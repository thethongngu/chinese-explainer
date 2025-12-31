<script lang="ts">
	import { onMount } from 'svelte';

	interface ParsedWord {
		word: string;
		pinyin: string;
		type: 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'particle' | 'preposition' | 'conjunction' | 'quantifier' | 'phrase';
		meaning: string;
	}

	interface CharacterDetail {
		character: string;
		pinyin: string;
		meaning: string;
		radicals: {
			radical: string;
			name: string;
			meaning: string;
			contribution: string;
		}[];
		contribution: string; // How this character contributes to the word
	}

	// Sample data
	const sampleSentence = "我今天去超市买了一些水果";

	const sampleResult: ParsedWord[] = [
		{ word: "我", pinyin: "wǒ", type: "pronoun", meaning: "I, me" },
		{ word: "今天", pinyin: "jīntiān", type: "noun", meaning: "today" },
		{ word: "去", pinyin: "qù", type: "verb", meaning: "to go" },
		{ word: "超市", pinyin: "chāoshì", type: "noun", meaning: "supermarket" },
		{ word: "买", pinyin: "mǎi", type: "verb", meaning: "to buy" },
		{ word: "了", pinyin: "le", type: "particle", meaning: "completed action marker" },
		{ word: "一些", pinyin: "yīxiē", type: "quantifier", meaning: "some, a few" },
		{ word: "水果", pinyin: "shuǐguǒ", type: "noun", meaning: "fruit" }
	];

	// Sample radical composition data for each character
	const characterDetails: Record<string, CharacterDetail> = {
		"我": {
			character: "我",
			pinyin: "wǒ",
			meaning: "I, me, self",
			radicals: [
				{ radical: "戈", name: "gē", meaning: "halberd, weapon", contribution: "Provides the phonetic element and original meaning related to weapons; the character evolved to mean 'self' as the one who holds the weapon" }
			],
			contribution: "As a single-character word, 我 directly means 'I' or 'me', the first-person pronoun"
		},
		"今": {
			character: "今",
			pinyin: "jīn",
			meaning: "now, present, current",
			radicals: [
				{ radical: "人", name: "rén", meaning: "person", contribution: "The top part resembles a person, suggesting the present moment as it relates to people" },
				{ radical: "一", name: "yī", meaning: "one", contribution: "Represents a single point in time - the present" }
			],
			contribution: "Provides the meaning of 'present/current' in 今天, indicating the current day"
		},
		"天": {
			character: "天",
			pinyin: "tiān",
			meaning: "sky, day, heaven",
			radicals: [
				{ radical: "一", name: "yī", meaning: "one", contribution: "Represents the sky above" },
				{ radical: "大", name: "dà", meaning: "big, large", contribution: "A person with arms stretched wide, with a line above representing the sky/heaven above humans" }
			],
			contribution: "Provides the meaning of 'day' in 今天, combining with 今 to mean 'this day' = today"
		},
		"去": {
			character: "去",
			pinyin: "qù",
			meaning: "to go, to leave",
			radicals: [
				{ radical: "土", name: "tǔ", meaning: "earth, ground", contribution: "Represents the ground one walks on when going somewhere" },
				{ radical: "厶", name: "sī", meaning: "private, secret", contribution: "Originally depicted a person leaving, going away from a place" }
			],
			contribution: "As a single-character word, 去 means 'to go' - the main verb indicating movement toward the supermarket"
		},
		"超": {
			character: "超",
			pinyin: "chāo",
			meaning: "to exceed, super-, to surpass",
			radicals: [
				{ radical: "走", name: "zǒu", meaning: "to walk, to run", contribution: "Semantic component indicating movement or going beyond" },
				{ radical: "召", name: "zhào", meaning: "to summon", contribution: "Phonetic component providing the 'chao' sound" }
			],
			contribution: "Provides 'super-' meaning in 超市, indicating a large-scale market that surpasses regular stores"
		},
		"市": {
			character: "市",
			pinyin: "shì",
			meaning: "market, city",
			radicals: [
				{ radical: "亠", name: "tóu", meaning: "lid, head", contribution: "Top cover representing a marketplace shelter or stall roof" },
				{ radical: "巾", name: "jīn", meaning: "cloth, towel", contribution: "Originally depicted goods (cloth) displayed for sale at a market" }
			],
			contribution: "Provides 'market' meaning in 超市, combining with 超 to mean 'supermarket'"
		},
		"买": {
			character: "买",
			pinyin: "mǎi",
			meaning: "to buy, to purchase",
			radicals: [
				{ radical: "乛", name: "yǐ", meaning: "hook", contribution: "Simplified from 貝 (shell/money), indicating exchange of money" },
				{ radical: "头", name: "tóu", meaning: "head", contribution: "Simplified form; originally showed cowrie shells (ancient currency) being exchanged" }
			],
			contribution: "As a single-character word, 买 is the main action verb meaning 'to buy'"
		},
		"了": {
			character: "了",
			pinyin: "le",
			meaning: "completed action particle; to finish",
			radicals: [
				{ radical: "了", name: "liǎo", meaning: "to complete", contribution: "Pictograph of a child with�arms wrapped, indicating completion or ending" }
			],
			contribution: "Grammar particle indicating the action 买 (buying) has been completed - past tense marker"
		},
		"一": {
			character: "一",
			pinyin: "yī",
			meaning: "one, a, single",
			radicals: [
				{ radical: "一", name: "yī", meaning: "one", contribution: "A single horizontal stroke representing the number one - the most basic numeral" }
			],
			contribution: "Provides the 'one' or 'a' meaning in 一些, forming the quantifier 'some'"
		},
		"些": {
			character: "些",
			pinyin: "xiē",
			meaning: "some, a few, several",
			radicals: [
				{ radical: "止", name: "zhǐ", meaning: "to stop, foot", contribution: "Suggests a stopping point or limited quantity" },
				{ radical: "二", name: "èr", meaning: "two", contribution: "Indicates more than one but a small, indefinite number" }
			],
			contribution: "Combines with 一 to form 一些 meaning 'some' or 'a few', indicating an unspecified small quantity of fruit"
		},
		"水": {
			character: "水",
			pinyin: "shuǐ",
			meaning: "water",
			radicals: [
				{ radical: "水", name: "shuǐ", meaning: "water", contribution: "Pictograph of flowing water - depicts streams flowing with a central current" }
			],
			contribution: "Provides the 'water/liquid' association in 水果, historically referring to the juicy nature of fruits"
		},
		"果": {
			character: "果",
			pinyin: "guǒ",
			meaning: "fruit, result",
			radicals: [
				{ radical: "木", name: "mù", meaning: "tree, wood", contribution: "The bottom part represents a tree" },
				{ radical: "田", name: "tián", meaning: "field", contribution: "The top part represents fruit hanging on a tree (originally depicted round fruits)" }
			],
			contribution: "Provides the core meaning 'fruit' in 水果, with 水 specifying the juicy/fresh nature"
		}
	};

	// Prompt template for Gemini API
	const geminiPrompt = `You are a Chinese language expert. Parse the following Chinese sentence into its component words and phrases.

For each word/phrase, provide:
1. The Chinese characters
2. Pinyin with tone marks
3. Part of speech (noun, verb, adjective, adverb, pronoun, particle, preposition, conjunction, quantifier, or phrase)
4. English meaning

Rules:
- Split the sentence into meaningful units that reflect proper Chinese grammar
- Keep compound words together (e.g., 超市, 今天)
- Identify grammatical particles (了, 的, 地, 得, etc.)
- For phrases, explain their grammatical function

Respond in JSON format:
{
  "words": [
    {
      "word": "Chinese characters",
      "pinyin": "pinyin with tones",
      "type": "part of speech",
      "meaning": "English meaning"
    }
  ]
}

Chinese sentence to parse:
`;

	let inputSentence = $state(sampleSentence);
	let parsedWords = $state<ParsedWord[]>(sampleResult);
	let isLoading = $state(false);
	let errorMessage = $state('');

	// Modal state
	let modalOpen = $state(false);
	let selectedCharacter = $state<CharacterDetail | null>(null);
	let selectedWord = $state<ParsedWord | null>(null);

	// Settings state
	let settingsOpen = $state(false);
	let apiKey = $state('');

	// Load API key from localStorage on mount
	onMount(() => {
		const savedKey = localStorage.getItem('gemini-api-key');
		if (savedKey) {
			apiKey = savedKey;
		}
	});

	// Save API key to localStorage
	function saveApiKey() {
		localStorage.setItem('gemini-api-key', apiKey);
		settingsOpen = false;
	}

	async function handleParse() {
		if (!apiKey) {
			errorMessage = 'Please set your Gemini API key in settings first.';
			settingsOpen = true;
			return;
		}

		isLoading = true;
		errorMessage = '';

		try {
			const response = await fetch(
				`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						contents: [
							{
								parts: [
									{
										text: geminiPrompt + inputSentence
									}
								]
							}
						],
						generationConfig: {
							responseMimeType: 'application/json'
						}
					})
				}
			);

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error?.message || 'API request failed');
			}

			const data = await response.json();
			const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

			if (!textContent) {
				throw new Error('No response from API');
			}

			const parsed = JSON.parse(textContent);
			parsedWords = parsed.words;
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to parse sentence';
			console.error('Parse error:', err);
		} finally {
			isLoading = false;
		}
	}

	function getTypeLabel(type: string): string {
		const labels: Record<string, string> = {
			noun: 'Noun',
			verb: 'Verb',
			adjective: 'Adjective',
			adverb: 'Adverb',
			pronoun: 'Pronoun',
			particle: 'Particle',
			preposition: 'Preposition',
			conjunction: 'Conjunction',
			quantifier: 'Quantifier',
			phrase: 'Phrase'
		};
		return labels[type] || type;
	}

	function openCharacterModal(char: string, word: ParsedWord) {
		const detail = characterDetails[char];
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

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			if (settingsOpen) {
				settingsOpen = false;
			} else if (modalOpen) {
				closeModal();
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<button class="settings-button" onclick={() => settingsOpen = true} title="Settings">
	<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
		<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
		<circle cx="12" cy="12" r="3"></circle>
	</svg>
</button>

<main>
	<header>
		<h1>Chinese Parser</h1>
		<p class="subtitle">Split sentences into meaningful components</p>
	</header>

	<section class="input-section">
		<textarea
			bind:value={inputSentence}
			placeholder="Paste Chinese sentence here..."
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
		<section class="result-section">
			<div class="words-grid">
				{#each parsedWords as word}
					<div class="word-card">
						<span class="type-badge">{getTypeLabel(word.type)}</span>
						<div class="word-chinese">
							{#each word.word.split('') as char}
								<button
									class="char-button"
									onclick={() => openCharacterModal(char, word)}
									title="Click to see radical composition"
								>
									{char}
								</button>
							{/each}
						</div>
						<div class="word-pinyin">{word.pinyin}</div>
						<div class="word-meaning">{word.meaning}</div>
						<button class="save-button" title="Save for review">
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
							</svg>
						</button>
					</div>
				{/each}
			</div>
		</section>

		<section class="sentence-flow">
			<h2>Sentence Structure</h2>
			<div class="flow">
				{#each parsedWords as word, i}
					<span class="flow-item">
						<span class="flow-word">{word.word}</span>
						<span class="flow-type">{getTypeLabel(word.type)}</span>
					</span>
					{#if i < parsedWords.length - 1}
						<span class="flow-arrow">+</span>
					{/if}
				{/each}
			</div>
		</section>
	{/if}
</main>

<!-- Modal -->
{#if modalOpen && selectedCharacter && selectedWord}
	<div class="modal-overlay" onclick={closeModal} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && closeModal()}>
		<div class="modal-card" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
			<button class="modal-close" onclick={closeModal} aria-label="Close modal">&times;</button>

			<div class="modal-header">
				<div class="modal-character">{selectedCharacter.character}</div>
				<div class="modal-pinyin">{selectedCharacter.pinyin}</div>
				<div class="modal-meaning">{selectedCharacter.meaning}</div>
			</div>

			<div class="modal-section">
				<h3>Radical Composition</h3>
				<div class="radicals-list">
					{#each selectedCharacter.radicals as radical}
						<div class="radical-item">
							<div class="radical-char">{radical.radical}</div>
							<div class="radical-info">
								<div class="radical-name">{radical.name} — {radical.meaning}</div>
								<div class="radical-contribution">{radical.contribution}</div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<div class="modal-section">
				<h3>Role in「{selectedWord.word}」</h3>
				<p class="contribution-text">{selectedCharacter.contribution}</p>
			</div>
		</div>
	</div>
{/if}

<!-- Settings Modal -->
{#if settingsOpen}
	<div class="modal-overlay" onclick={() => settingsOpen = false} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && (settingsOpen = false)}>
		<div class="modal-card settings-modal" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
			<button class="modal-close" onclick={() => settingsOpen = false} aria-label="Close settings">&times;</button>

			<div class="modal-header">
				<h2 class="settings-title">Settings</h2>
			</div>

			<div class="modal-section">
				<h3>Gemini API Key</h3>
				<input
					type="password"
					class="api-input"
					bind:value={apiKey}
					placeholder="Enter your API key"
				/>
				<p class="api-hint">Get your API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a></p>
				<button class="save-api-button" onclick={saveApiKey}>
					Save
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.settings-button {
		all: unset;
		position: fixed;
		top: 24px;
		right: 24px;
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		cursor: pointer;
		transition: color 0.15s ease;
		z-index: 100;
	}

	.settings-button:hover {
		color: #000;
	}

	main {
		max-width: 800px;
		margin: 0 auto;
		padding: 80px 24px;
	}

	header {
		margin-bottom: 64px;
	}

	h1 {
		font-size: 48px;
		font-weight: 600;
		letter-spacing: -0.02em;
		margin-bottom: 8px;
	}

	h2 {
		font-size: 14px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		margin-bottom: 24px;
		color: #666;
	}

	h3 {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin-bottom: 16px;
		color: #000;
	}

	.subtitle {
		font-size: 18px;
		color: #666;
	}

	.input-section {
		margin-bottom: 64px;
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
		margin-bottom: 64px;
	}

	.words-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 16px;
	}

	.word-card {
		position: relative;
		padding: 24px 16px 32px;
		border: 2px solid #000;
		background: #fff;
	}

	.type-badge {
		position: absolute;
		top: -1px;
		right: -1px;
		padding: 4px 10px;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.05em;
		background: #000;
		color: #fff;
	}

	.word-chinese {
		font-size: 32px;
		font-weight: 500;
		margin-top: 8px;
		margin-bottom: 4px;
		display: flex;
		gap: 2px;
	}

	.char-button {
		all: unset;
		cursor: pointer;
		padding: 4px 6px;
		margin: -4px -2px;
		border-radius: 4px;
		transition: color 0.15s ease, background-color 0.15s ease;
		display: inline-block;
		font-weight: 500;
	}

	button.char-button:hover {
		color: #0066cc;
		background-color: #dbeafe;
	}

	button.char-button:active {
		background-color: #bfdbfe;
	}

	.word-pinyin {
		font-size: 14px;
		color: #666;
		margin-bottom: 8px;
	}

	.word-meaning {
		font-size: 13px;
		color: #333;
		line-height: 1.4;
	}

	.save-button {
		all: unset;
		position: absolute;
		bottom: 12px;
		right: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #ccc;
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.save-button:hover {
		color: #000;
	}

	.save-button:active svg {
		fill: #000;
	}

	.sentence-flow {
		padding-top: 48px;
		border-top: 1px solid #eee;
	}

	.flow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}

	.flow-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}

	.flow-word {
		font-size: 20px;
		font-weight: 500;
	}

	.flow-type {
		font-size: 10px;
		font-weight: 500;
		letter-spacing: 0.05em;
		color: #666;
		padding: 2px 6px;
		border: 1px solid #ddd;
	}

	.flow-arrow {
		color: #ccc;
		font-size: 16px;
	}

	/* Modal Styles */
	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		z-index: 1000;
		animation: fadeIn 0.2s ease;
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	.modal-card {
		background: #fff;
		border: 2px solid #000;
		max-width: 480px;
		width: 100%;
		max-height: 80vh;
		overflow-y: auto;
		position: relative;
		animation: slideUp 0.2s ease;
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

	.modal-close {
		all: unset;
		position: absolute;
		top: 16px;
		right: 16px;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24px;
		cursor: pointer;
		color: #666;
		transition: color 0.15s;
	}

	.modal-close:hover {
		color: #000;
	}

	.modal-header {
		padding: 40px 32px 32px;
		text-align: center;
		border-bottom: 1px solid #eee;
	}

	.modal-character {
		font-size: 72px;
		font-weight: 500;
		line-height: 1;
		margin-bottom: 8px;
	}

	.modal-pinyin {
		font-size: 18px;
		color: #666;
		margin-bottom: 4px;
	}

	.modal-meaning {
		font-size: 14px;
		color: #333;
	}

	.modal-section {
		padding: 24px 32px;
		border-bottom: 1px solid #eee;
	}

	.modal-section:last-child {
		border-bottom: none;
	}

	.radicals-list {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.radical-item {
		display: flex;
		gap: 16px;
		align-items: flex-start;
	}

	.radical-char {
		font-size: 36px;
		font-weight: 500;
		width: 56px;
		height: 56px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 2px solid #000;
		flex-shrink: 0;
	}

	.radical-info {
		flex: 1;
	}

	.radical-name {
		font-size: 14px;
		font-weight: 500;
		margin-bottom: 4px;
	}

	.radical-contribution {
		font-size: 13px;
		color: #555;
		line-height: 1.5;
	}

	.contribution-text {
		font-size: 14px;
		line-height: 1.6;
		color: #333;
	}

	/* Settings Modal */
	.settings-modal {
		max-width: 400px;
	}

	.settings-title {
		font-size: 24px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: #000;
		text-transform: none;
		margin: 0;
	}

	.api-input {
		width: 100%;
		padding: 14px 16px;
		font-size: 14px;
		font-family: inherit;
		border: 2px solid #000;
		background: #fff;
		outline: none;
		transition: box-shadow 0.2s;
	}

	.api-input:focus {
		box-shadow: 3px 3px 0 #000;
	}

	.api-input::placeholder {
		color: #999;
	}

	.api-hint {
		margin-top: 12px;
		font-size: 12px;
		color: #666;
	}

	.api-hint a {
		color: #000;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.api-hint a:hover {
		text-decoration: none;
	}

	.save-api-button {
		margin-top: 20px;
		width: 100%;
		padding: 14px 24px;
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

	.save-api-button:hover {
		background: #fff;
		color: #000;
	}
</style>
