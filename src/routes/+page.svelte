<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { savedCards } from '$lib/stores';
	import { parseSentence, extractLyrics } from '$lib/api';
	import { sampleSentence, sampleResult, characterDetails, languageOptions } from '$lib/sampleData';
	import {
		CharacterModal,
		SettingsModal,
		HistorySidebar,
		WordCard,
		SentenceFlow,
		type HistoryItem
	} from '$lib/components';
	import type { ParsedWord, CharacterDetail, SavedCard, LyricLine } from '$lib/types';

	// YouTube IFrame API types
	declare global {
		interface Window {
			YT: {
				Player: new (elementId: string, config: YouTubePlayerConfig) => YouTubePlayer;
				PlayerState: {
					PLAYING: number;
					PAUSED: number;
					ENDED: number;
				};
			};
			onYouTubeIframeAPIReady: () => void;
		}
	}

	interface YouTubePlayerConfig {
		videoId: string;
		events?: {
			onReady?: (event: { target: YouTubePlayer }) => void;
			onStateChange?: (event: { data: number }) => void;
		};
	}

	interface YouTubePlayer {
		getCurrentTime: () => number;
		seekTo: (seconds: number, allowSeekAhead: boolean) => void;
		pauseVideo: () => void;
		playVideo: () => void;
		destroy: () => void;
	}

	// State
	let inputSentence = $state(sampleSentence);
	let parsedWords = $state<ParsedWord[]>(sampleResult);
	let isLoading = $state(false);
	let errorMessage = $state('');

	// Lyrics state
	let lyrics = $state<LyricLine[]>([]);
	let isExtractingLyrics = $state(false);
	let currentVideoTime = $state(0);
	let ytPlayer: YouTubePlayer | null = null;
	let timeUpdateInterval: ReturnType<typeof setInterval> | null = null;
	let ytApiReady = $state(false);
	let previousVideoId: string | null = null;
	let pendingLyrics: LyricLine[] | null = null; // Lyrics to restore after video ID change
	let pendingParsedLyricsMap: Map<string, { words: ParsedWord[], characters: Record<string, CharacterDetail> }> | null = null; // Parsed lyrics to restore

	// Store parsed results per lyric text
	let parsedLyricsMap = $state<Map<string, { words: ParsedWord[], characters: Record<string, CharacterDetail> }>>(new Map());

	// Current lyric index based on video time
	let currentLyricIndex = $derived(() => {
		if (lyrics.length === 0) return -1;
		return lyrics.findIndex(line => currentVideoTime >= line.startTime && currentVideoTime < line.endTime);
	});

	// Current lyric based on video time
	let currentLyric = $derived(() => {
		const index = currentLyricIndex();
		if (index === -1) return null;
		return lyrics[index];
	});

	// Current lyric's parsed data (if available)
	let currentLyricParsed = $derived(() => {
		const lyric = currentLyric();
		if (!lyric) return null;
		return parsedLyricsMap.get(lyric.text) || null;
	});

	// Navigate to a specific lyric and sync video
	function goToLyric(index: number) {
		if (index < 0 || index >= lyrics.length) return;
		const lyric = lyrics[index];
		if (ytPlayer && lyric) {
			ytPlayer.seekTo(lyric.startTime, true);
			currentVideoTime = lyric.startTime;
		}
	}

	function goToPreviousLyric() {
		const index = currentLyricIndex();
		if (index > 0) {
			goToLyric(index - 1);
		} else if (index === -1 && lyrics.length > 0) {
			// Find the lyric before current time
			const prevIndex = lyrics.findLastIndex(line => line.endTime <= currentVideoTime);
			if (prevIndex >= 0) {
				goToLyric(prevIndex);
			}
		}
	}

	function goToNextLyric() {
		const index = currentLyricIndex();
		if (index >= 0 && index < lyrics.length - 1) {
			goToLyric(index + 1);
		} else if (index === -1 && lyrics.length > 0) {
			// Find the next lyric after current time
			const nextIndex = lyrics.findIndex(line => line.startTime > currentVideoTime);
			if (nextIndex >= 0) {
				goToLyric(nextIndex);
			}
		}
	}

	// YouTube video detection
	function extractYouTubeVideoId(text: string): string | null {
		// Match YouTube Shorts URLs
		const shortsMatch = text.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
		if (shortsMatch) return shortsMatch[1];

		// Match standard YouTube URLs
		const standardMatch = text.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
		if (standardMatch) return standardMatch[1];

		return null;
	}

	let youtubeVideoId = $derived(extractYouTubeVideoId(inputSentence));

	// Dynamic character details from API
	let apiCharacterDetails = $state<Record<string, CharacterDetail>>({});

	// Modal state
	let modalOpen = $state(false);
	let selectedCharacter = $state<CharacterDetail | null>(null);
	let selectedWord = $state<ParsedWord | null>(null);

	// Settings state
	let settingsOpen = $state(false);
	let apiKey = $state('');
	let nativeLanguage = $state('English');
	let selectedModel = $state('gemini-2.5-flash');
	const modelOptions = [
		{ value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
		{ value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
		{ value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite' }
	];

	// History state
	let historyOpen = $state(false);
	let history = $state<HistoryItem[]>([]);

	// Reactive subscription to savedCards store
	let savedCardsValue = $state<SavedCard[]>([]);
	savedCards.subscribe(value => {
		savedCardsValue = value;
	});

	// Load YouTube IFrame API
	function loadYouTubeAPI() {
		if (window.YT) {
			ytApiReady = true;
			return;
		}
		const tag = document.createElement('script');
		tag.src = 'https://www.youtube.com/iframe_api';
		const firstScriptTag = document.getElementsByTagName('script')[0];
		firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

		window.onYouTubeIframeAPIReady = () => {
			ytApiReady = true;
			if (youtubeVideoId) {
				initializePlayer(youtubeVideoId);
			}
		};
	}

	// Initialize YouTube player
	function initializePlayer(videoId: string) {
		if (!ytApiReady || !window.YT) return;

		// Clean up existing player
		if (ytPlayer) {
			ytPlayer.destroy();
			ytPlayer = null;
		}
		if (timeUpdateInterval) {
			clearInterval(timeUpdateInterval);
			timeUpdateInterval = null;
		}

		// Wait for DOM element to be ready
		setTimeout(() => {
			const playerElement = document.getElementById('youtube-player');
			if (!playerElement) return;

			ytPlayer = new window.YT.Player('youtube-player', {
				videoId: videoId,
				events: {
					onReady: (event) => {
						console.log('YouTube player ready');
					},
					onStateChange: (event) => {
						if (event.data === window.YT.PlayerState.PLAYING) {
							// Start time tracking
							if (timeUpdateInterval) clearInterval(timeUpdateInterval);
							timeUpdateInterval = setInterval(() => {
								if (ytPlayer) {
									currentVideoTime = ytPlayer.getCurrentTime();
								}
							}, 100);
						} else {
							// Stop time tracking when not playing
							if (timeUpdateInterval) {
								clearInterval(timeUpdateInterval);
								timeUpdateInterval = null;
							}
						}
					}
				}
			});
		}, 100);
	}

	// Watch for video ID changes
	$effect(() => {
		if (youtubeVideoId) {
			if (youtubeVideoId !== previousVideoId) {
				previousVideoId = youtubeVideoId;
				currentVideoTime = 0;
				// Clean up old player
				if (ytPlayer) {
					ytPlayer.destroy();
					ytPlayer = null;
				}
				if (timeUpdateInterval) {
					clearInterval(timeUpdateInterval);
					timeUpdateInterval = null;
				}
				// Restore pending parsed lyrics map from history, or clear for new video
				if (pendingParsedLyricsMap) {
					parsedLyricsMap = pendingParsedLyricsMap;
					pendingParsedLyricsMap = null;
				} else {
					parsedLyricsMap = new Map();
				}
				// Restore pending lyrics from history, or clear lyrics for new video
				if (pendingLyrics) {
					lyrics = pendingLyrics;
					pendingLyrics = null;
				} else {
					lyrics = [];
				}
			}
			// Always try to initialize after DOM updates (key block recreates element)
			if (ytApiReady) {
				setTimeout(() => initializePlayer(youtubeVideoId), 150);
			}
		} else {
			// Reset previousVideoId when switching away from video mode
			// so that returning to the same video will properly restore lyrics
			previousVideoId = null;
		}
	});

	// Load settings from localStorage on mount
	onMount(() => {
		loadYouTubeAPI();

		const savedKey = localStorage.getItem('gemini-api-key');
		if (savedKey) {
			apiKey = savedKey;
		}
		const savedLanguage = localStorage.getItem('native-language');
		if (savedLanguage) {
			nativeLanguage = savedLanguage;
		}
		const savedModel = localStorage.getItem('gemini-model');
		if (savedModel) {
			selectedModel = savedModel;
		}
		const savedHistory = localStorage.getItem('query-history');
		if (savedHistory) {
			try {
				history = JSON.parse(savedHistory);
			} catch (e) {
				console.error('Failed to parse history:', e);
			}
		}
	});

	// Cleanup on destroy
	onDestroy(() => {
		if (timeUpdateInterval) {
			clearInterval(timeUpdateInterval);
		}
		if (ytPlayer) {
			ytPlayer.destroy();
		}
	});

	// Save to history
	function saveToHistory(query: string, words: ParsedWord[], characters: Record<string, CharacterDetail>) {
		const newItem: HistoryItem = {
			id: Date.now().toString(),
			query,
			type: 'text',
			words,
			characters,
			timestamp: Date.now()
		};
		history = [newItem, ...history.filter(h => h.query !== query || h.type !== 'text')].slice(0, 50);
		localStorage.setItem('query-history', JSON.stringify(history));
	}

	// Save video to history
	function saveVideoToHistory(videoId: string, extractedLyrics: LyricLine[]) {
		const query = `https://www.youtube.com/shorts/${videoId}`;
		const newItem: HistoryItem = {
			id: Date.now().toString(),
			query,
			type: 'video',
			words: [],
			characters: {},
			lyrics: extractedLyrics,
			videoId,
			timestamp: Date.now()
		};
		history = [newItem, ...history.filter(h => h.videoId !== videoId || h.type !== 'video')].slice(0, 50);
		localStorage.setItem('query-history', JSON.stringify(history));
	}

	// History handlers
	function loadFromHistory(item: HistoryItem) {
		if (item.type === 'video' && item.videoId && item.lyrics) {
			// Load video history - set pending lyrics BEFORE changing input
			// so the effect will restore them instead of clearing
			pendingLyrics = item.lyrics;

			// Pre-populate parsed lyrics map from text history items that match lyric texts
			const newParsedMap = new Map<string, { words: ParsedWord[], characters: Record<string, CharacterDetail> }>();
			for (const lyric of item.lyrics) {
				const matchingHistory = history.find(h => h.type === 'text' && h.query === lyric.text);
				if (matchingHistory) {
					newParsedMap.set(lyric.text, {
						words: matchingHistory.words,
						characters: matchingHistory.characters
					});
				}
			}
			pendingParsedLyricsMap = newParsedMap;

			parsedWords = [];
			apiCharacterDetails = {};
			inputSentence = item.query;
		} else {
			// Load text history
			pendingLyrics = null;
			pendingParsedLyricsMap = null;
			inputSentence = item.query;
			parsedWords = item.words;
			apiCharacterDetails = item.characters;
			lyrics = [];
		}
		historyOpen = false;
	}

	function deleteHistoryItem(id: string) {
		history = history.filter(h => h.id !== id);
		localStorage.setItem('query-history', JSON.stringify(history));
	}

	function clearHistory() {
		history = [];
		localStorage.removeItem('query-history');
	}

	// Settings handlers
	function saveSettings(newApiKey: string, newLanguage: string, newModel: string) {
		apiKey = newApiKey;
		nativeLanguage = newLanguage;
		selectedModel = newModel;
		localStorage.setItem('gemini-api-key', apiKey);
		localStorage.setItem('native-language', nativeLanguage);
		localStorage.setItem('gemini-model', selectedModel);
		settingsOpen = false;
	}

	// Parse handler
	async function handleParse() {
		if (!apiKey) {
			errorMessage = 'Please set your Gemini API key in settings first.';
			settingsOpen = true;
			return;
		}

		isLoading = true;
		errorMessage = '';

		try {
			const result = await parseSentence(inputSentence, apiKey, nativeLanguage, selectedModel);
			parsedWords = result.words;
			apiCharacterDetails = result.characters;
			saveToHistory(inputSentence, parsedWords, apiCharacterDetails);
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to parse sentence';
			console.error('Parse error:', err);
		} finally {
			isLoading = false;
		}
	}

	// Extract lyrics handler
	async function handleExtractLyrics() {
		if (!apiKey) {
			errorMessage = 'Please set your Gemini API key in settings first.';
			settingsOpen = true;
			return;
		}

		if (!youtubeVideoId) {
			errorMessage = 'Please enter a YouTube URL first.';
			return;
		}

		isExtractingLyrics = true;
		errorMessage = '';

		try {
			const videoUrl = `https://www.youtube.com/watch?v=${youtubeVideoId}`;
			const result = await extractLyrics(videoUrl, apiKey, selectedModel);
			lyrics = result.lyrics;
			saveVideoToHistory(youtubeVideoId, result.lyrics);
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to extract lyrics';
			console.error('Lyrics extraction error:', err);
		} finally {
			isExtractingLyrics = false;
		}
	}

	// Parse current lyric when clicked
	async function parseCurrentLyric() {
		const lyric = currentLyric();
		if (!lyric || !apiKey) return;

		// Pause the video while parsing
		if (ytPlayer) {
			ytPlayer.pauseVideo();
		}

		isLoading = true;
		errorMessage = '';

		try {
			const result = await parseSentence(lyric.text, apiKey, nativeLanguage, selectedModel);
			// Store in the lyrics map
			parsedLyricsMap.set(lyric.text, {
				words: result.words,
				characters: result.characters
			});
			// Trigger reactivity by reassigning
			parsedLyricsMap = new Map(parsedLyricsMap);
			// Save the lyric query to history
			saveToHistory(lyric.text, result.words, result.characters);
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to parse lyric';
			console.error('Parse error:', err);
		} finally {
			isLoading = false;
		}
	}

	// Character modal handlers
	function openCharacterModal(char: string, word: ParsedWord, customCharacters?: Record<string, CharacterDetail>) {
		const chars = customCharacters || apiCharacterDetails;
		const detail = chars[char] || characterDetails[char];
		if (detail) {
			selectedCharacter = detail;
			selectedWord = word;
			modalOpen = true;
		}
	}

	function closeModal() {
		modalOpen = false;
		selectedCharacter = null;
		selectedWord = null;
	}

	// Save word handlers
	function isWordSaved(word: ParsedWord): boolean {
		return savedCardsValue.some(c => c.word.word === word.word && c.word.pinyin === word.pinyin);
	}

	function toggleSaveWord(word: ParsedWord, customCharacters?: Record<string, CharacterDetail>) {
		savedCards.update(cards => {
			const exists = cards.some(c => c.word.word === word.word && c.word.pinyin === word.pinyin);
			if (exists) {
				return cards.filter(c => !(c.word.word === word.word && c.word.pinyin === word.pinyin));
			} else {
				const chars = customCharacters || apiCharacterDetails;
				const charDetails: Record<string, CharacterDetail> = {};
				for (const char of word.word) {
					const detail = chars[char] || characterDetails[char];
					if (detail) {
						charDetails[char] = detail;
					}
				}
				return [...cards, {
					word,
					characterDetails: charDetails,
					savedAt: Date.now()
				}];
			}
		});
	}

	// Keyboard handler
	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			if (historyOpen) {
				historyOpen = false;
			} else if (settingsOpen) {
				settingsOpen = false;
			} else if (modalOpen) {
				closeModal();
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="left-buttons">
	<button class="icon-button" onclick={() => historyOpen = !historyOpen} title="History">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<circle cx="12" cy="12" r="10"></circle>
			<polyline points="12 6 12 12 16 14"></polyline>
		</svg>
	</button>
	<button class="icon-button" onclick={() => goto('/saved')} title="Saved words">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
		</svg>
	</button>
</div>

<div class="right-buttons">
	{#if apiKey}
		<span class="api-status-indicator" title="API key configured"></span>
	{/if}
	<button class="icon-button" onclick={() => settingsOpen = true} title="Settings">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
			<circle cx="12" cy="12" r="3"></circle>
		</svg>
	</button>
</div>

<main>
	<header>
		<h1>Chinese Parser</h1>
	</header>

	<div class="two-column-layout">
		<section class="left-column">
			<div class="input-section">
				<textarea
					bind:value={inputSentence}
					placeholder="Paste Chinese sentence or YouTube Shorts URL..."
					rows="2"
				></textarea>
				{#if errorMessage}
					<p class="error-message">{errorMessage}</p>
				{/if}
				<button
					class="action-button"
					onclick={youtubeVideoId ? handleExtractLyrics : handleParse}
					disabled={(youtubeVideoId ? isExtractingLyrics : isLoading) || !inputSentence.trim()}
				>
					{#if youtubeVideoId}
						{isExtractingLyrics ? 'Extracting...' : 'Extract Lyrics'}
					{:else}
						{isLoading ? 'Parsing...' : 'Parse'}
					{/if}
				</button>
			</div>
			{#if youtubeVideoId}
				{#key youtubeVideoId}
					<div class="video-container">
						<div id="youtube-player"></div>
					</div>
				{/key}
			{/if}
		</section>

		<section class="right-column">
			{#if youtubeVideoId && lyrics.length > 0}
				<div class="current-lyric-section">
					<button
						class="lyric-nav-button prev"
						onclick={goToPreviousLyric}
						disabled={currentLyricIndex() <= 0 && lyrics.findLastIndex(line => line.endTime <= currentVideoTime) < 0}
						title="Previous lyric"
					>
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<polyline points="15 18 9 12 15 6"></polyline>
						</svg>
					</button>

					{#if currentLyric()}
						<button class="current-lyric" onclick={parseCurrentLyric} disabled={isLoading}>
							<span class="lyric-text">{currentLyric()?.text}</span>
							<span class="lyric-hint">{isLoading ? 'Parsing...' : 'Click to parse'}</span>
						</button>
					{:else if currentVideoTime === 0}
						<div class="current-lyric empty">
							<span class="lyric-text">&nbsp;</span>
							<span class="lyric-hint">Play video to see lyrics</span>
						</div>
					{:else}
						<button class="current-lyric empty" disabled>
							<span class="lyric-text">&nbsp;</span>
							<span class="lyric-hint">&nbsp;</span>
						</button>
					{/if}

					<button
						class="lyric-nav-button next"
						onclick={goToNextLyric}
						disabled={currentLyricIndex() >= lyrics.length - 1 && lyrics.findIndex(line => line.startTime > currentVideoTime) < 0}
						title="Next lyric"
					>
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<polyline points="9 18 15 12 9 6"></polyline>
						</svg>
					</button>
				</div>
			{/if}

			{#if youtubeVideoId && lyrics.length > 0}
				<!-- Video mode: show cards for current lyric if parsed -->
				{#if currentLyricParsed()}
					<SentenceFlow words={currentLyricParsed()?.words || []} />

					<div class="result-section">
						<div class="words-grid">
							{#each currentLyricParsed()?.words || [] as word}
								<WordCard
									{word}
									isSaved={isWordSaved(word)}
									onCharClick={(char) => openCharacterModal(char, word, currentLyricParsed()?.characters)}
									onToggleSave={() => toggleSaveWord(word, currentLyricParsed()?.characters)}
								/>
							{/each}
						</div>
					</div>
				{/if}
			{:else if parsedWords.length > 0}
				<!-- Text mode: show parsed words -->
				<SentenceFlow words={parsedWords} />

				<div class="result-section">
					<div class="words-grid">
						{#each parsedWords as word}
							<WordCard
								{word}
								isSaved={isWordSaved(word)}
								onCharClick={(char) => openCharacterModal(char, word)}
								onToggleSave={() => toggleSaveWord(word)}
							/>
						{/each}
					</div>
				</div>
			{/if}
		</section>
	</div>
</main>

<CharacterModal
	open={modalOpen}
	character={selectedCharacter}
	word={selectedWord}
	isSaved={selectedWord ? isWordSaved(selectedWord) : false}
	onClose={closeModal}
	onToggleSave={() => selectedWord && toggleSaveWord(selectedWord)}
/>

<HistorySidebar
	open={historyOpen}
	{history}
	onClose={() => historyOpen = false}
	onLoad={loadFromHistory}
	onDelete={deleteHistoryItem}
	onClear={clearHistory}
/>

<SettingsModal
	open={settingsOpen}
	{apiKey}
	{nativeLanguage}
	{languageOptions}
	model={selectedModel}
	{modelOptions}
	onClose={() => settingsOpen = false}
	onSave={saveSettings}
/>

<style>
	.left-buttons {
		position: fixed;
		top: 24px;
		left: 24px;
		display: flex;
		align-items: center;
		gap: 4px;
		z-index: 100;
	}

	.right-buttons {
		position: fixed;
		top: 24px;
		right: 24px;
		display: flex;
		align-items: center;
		gap: 8px;
		z-index: 100;
	}

	.icon-button {
		all: unset;
		width: 36px;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.icon-button:hover {
		color: #000;
	}

	.api-status-indicator {
		width: 8px;
		height: 8px;
		background: #22c55e;
		border-radius: 50%;
		box-shadow: 0 0 6px rgba(34, 197, 94, 0.5);
	}

	main {
		width: 100%;
		max-width: 1400px;
		margin: 0 auto;
		padding: 24px 24px 32px;
	}

	header {
		text-align: center;
		margin-bottom: 32px;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	header h1 {
		font-size: 18px;
		font-weight: 600;
		letter-spacing: -0.01em;
		margin: 0;
	}

	.two-column-layout {
		display: flex;
		justify-content: center;
		gap: 32px;
		padding-top: 24px;
	}

	.left-column {
		flex: 2;
		max-width: 40%;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 16px 24px 0;
		text-align: center;
	}

	.right-column {
		flex: 3;
		max-width: 60%;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0 24px;
		text-align: center;
	}

	.input-section {
		width: 100%;
	}

	.action-button {
		margin-top: 0px;
		padding: 14px 32px;
		width: 100%;
		font-size: 14px;
	}

	.video-container {
		width: 100%;
		aspect-ratio: 9 / 16;
		max-height: calc(100vh - 350px);
		margin-top: 16px;
		animation: slideUp 0.3s ease;
	}

	.video-container :global(iframe) {
		width: 100%;
		height: 100%;
		border: 2px solid #000;
	}

	#youtube-player {
		width: 100%;
		height: 100%;
	}

	.current-lyric-section {
		width: 100%;
		margin-bottom: 24px;
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.lyric-nav-button {
		all: unset;
		flex-shrink: 0;
		width: 48px;
		height: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 2px solid #000;
		background: #fff;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.lyric-nav-button:hover:not(:disabled) {
		background: #000;
		color: #fff;
	}

	.lyric-nav-button:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.current-lyric {
		all: unset;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 24px;
		min-height: 80px;
		background: #fafafa;
		border: 2px solid #000;
		cursor: pointer;
		transition: all 0.2s ease;
		box-sizing: border-box;
	}

	.current-lyric:hover:not(:disabled) {
		background: #f0f0f0;
		box-shadow: 4px 4px 0 #000;
	}

	.current-lyric:disabled {
		cursor: default;
	}

	.current-lyric.empty {
		cursor: default;
		background: #f5f5f5;
		border-color: #ddd;
	}

	.lyric-text {
		font-size: 28px;
		font-weight: 500;
		line-height: 1.4;
	}

	.lyric-hint {
		font-size: 12px;
		color: #666;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.error-message {
		margin-top: 16px;
		padding: 12px 16px;
		background: #fef2f2;
		border: 1px solid #ef4444;
		color: #dc2626;
		font-size: 14px;
	}

	textarea {
		width: 100%;
		padding: 12px 16px;
		font-size: 18px;
		font-family: inherit;
		border: 2px solid #000;
		background: #fff;
		resize: none;
		outline: none;
		transition: box-shadow 0.2s;
		box-sizing: border-box;
	}

	textarea:focus {
		box-shadow: 4px 4px 0 #000;
	}

	textarea::placeholder {
		color: #999;
	}

	button {
		margin-top: 16px;
		padding: 16px 48px;
		font-size: 14px;
		font-weight: 500;
		font-family: inherit;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		background: #000;
		color: #fff;
		border: 2px solid #000;
		cursor: pointer;
		transition: all 0.2s;
	}

	button:hover:not(:disabled) {
		background: #fff;
		color: #000;
	}

	button:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.result-section {
		width: 100%;
		margin-top: 24px;
	}

	.words-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 16px;
	}
</style>
