<script lang="ts">
	import type { ParsedWord } from '$lib/types';

	interface Props {
		words: ParsedWord[];
	}

	let { words }: Props = $props();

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

<section class="sentence-flow">
	<div class="flow">
		{#each words as word, i}
			<span class="flow-item">
				<span class="flow-word">{word.word}</span>
				<span class="flow-type">{getTypeLabel(word.type)}</span>
			</span>
			{#if i < words.length - 1}
				<span class="flow-arrow">+</span>
			{/if}
		{/each}
	</div>
</section>

<style>
	.sentence-flow {
		margin-bottom: 32px;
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
</style>
