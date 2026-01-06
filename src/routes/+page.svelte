<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { savedCards } from '$lib/stores';
	import { parseSentence } from '$lib/api';
	import { sampleSentence, sampleResult, characterDetails, languageOptions } from '$lib/sampleData';
	import {
		CharacterModal,
		SettingsModal,
		HistorySidebar,
		WordCard,
		SentenceFlow,
		type HistoryItem
	} from '$lib/components';
	import type { ParsedWord, CharacterDetail, SavedCard } from '$lib/types';

	// State
	let inputSentence = $state(sampleSentence);
	let parsedWords = $state<ParsedWord[]>(sampleResult);
	let isLoading = $state(false);
	let errorMessage = $state('');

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

	// History state
	let historyOpen = $state(false);
	let history = $state<HistoryItem[]>([]);

	// Reactive subscription to savedCards store
	let savedCardsValue = $state<SavedCard[]>([]);
	savedCards.subscribe(value => {
		savedCardsValue = value;
	});

	// Load settings from localStorage on mount
	onMount(() => {
		const savedKey = localStorage.getItem('gemini-api-key');
		if (savedKey) {
			apiKey = savedKey;
		}
		const savedLanguage = localStorage.getItem('native-language');
		if (savedLanguage) {
			nativeLanguage = savedLanguage;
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

	// Save to history
	function saveToHistory(query: string, words: ParsedWord[], characters: Record<string, CharacterDetail>) {
		const newItem: HistoryItem = {
			id: Date.now().toString(),
			query,
			words,
			characters,
			timestamp: Date.now()
		};
		history = [newItem, ...history.filter(h => h.query !== query)].slice(0, 50);
		localStorage.setItem('query-history', JSON.stringify(history));
	}

	// History handlers
	function loadFromHistory(item: HistoryItem) {
		inputSentence = item.query;
		parsedWords = item.words;
		apiCharacterDetails = item.characters;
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
	function saveSettings(newApiKey: string, newLanguage: string) {
		apiKey = newApiKey;
		nativeLanguage = newLanguage;
		localStorage.setItem('gemini-api-key', apiKey);
		localStorage.setItem('native-language', nativeLanguage);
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
			const result = await parseSentence(inputSentence, apiKey, nativeLanguage);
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

	// Character modal handlers
	function openCharacterModal(char: string, word: ParsedWord) {
		const detail = apiCharacterDetails[char] || characterDetails[char];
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

	function toggleSaveWord(word: ParsedWord) {
		savedCards.update(cards => {
			const exists = cards.some(c => c.word.word === word.word && c.word.pinyin === word.pinyin);
			if (exists) {
				return cards.filter(c => !(c.word.word === word.word && c.word.pinyin === word.pinyin));
			} else {
				const charDetails: Record<string, CharacterDetail> = {};
				for (const char of word.word) {
					const detail = apiCharacterDetails[char] || characterDetails[char];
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

	<section class="input-section">
		<textarea
			bind:value={inputSentence}
			placeholder="Paste Chinese sentence here to split into meaningful components..."
			rows="3"
		></textarea>
		<button onclick={handleParse} disabled={isLoading || !inputSentence.trim()}>
			{isLoading ? 'Parsing...' : 'Parse'}
		</button>
		{#if errorMessage}
			<p class="error-message">{errorMessage}</p>
		{/if}
	</section>

	{#if parsedWords.length > 0}
		<SentenceFlow words={parsedWords} />

		<section class="result-section">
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
		</section>
	{/if}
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
		max-width: 800px;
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

	.input-section {
		margin-bottom: 40px;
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
		padding: 20px;
		font-size: 24px;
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
		margin-bottom: 40px;
	}

	.words-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 16px;
	}
</style>
