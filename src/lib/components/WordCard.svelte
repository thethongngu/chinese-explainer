<script lang="ts">
	import type { ParsedWord } from '$lib/types';

	interface Props {
		word: ParsedWord;
		isSaved: boolean;
		onCharClick: (char: string) => void;
		onToggleSave: () => void;
	}

	let { word, isSaved, onCharClick, onToggleSave }: Props = $props();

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
</script>

<div class="word-card">
	<span class="type-badge">{getTypeLabel(word.type)}</span>
	<div class="word-chinese">
		{#each word.word.split('') as char}
			<button
				class="char-button"
				onclick={() => onCharClick(char)}
				title="Click to see radical composition"
			>
				{char}
			</button>
		{/each}
	</div>
	<div class="word-pinyin">{word.pinyin}</div>
	<div class="word-meaning">{word.meaning}</div>
	<button
		class="save-button"
		class:saved={isSaved}
		title={isSaved ? "Remove from saved" : "Save for review"}
		onclick={onToggleSave}
	>
		<svg width="16" height="16" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" stroke-width="2">
			<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
		</svg>
	</button>
</div>

<style>
	.word-card {
		position: relative;
		padding: 24px 16px 32px;
		border: 2px solid #000;
		background: #fff;
		text-align: left;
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

	.char-button:hover {
		color: #0066cc;
		background-color: #dbeafe;
	}

	.char-button:active {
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

	.save-button.saved {
		color: #000;
	}
</style>
