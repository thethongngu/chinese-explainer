<script lang="ts">
	import { goto } from '$app/navigation';
	import { savedCards } from '$lib/stores';
	import type { ParsedWord, CharacterDetail, SavedCard } from '$lib/types';

	// Modal state
	let modalOpen = $state(false);
	let selectedCharacter = $state<CharacterDetail | null>(null);
	let selectedWord = $state<ParsedWord | null>(null);
	let selectedCardDetails = $state<Record<string, CharacterDetail>>({});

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

	function openCharacterModal(char: string, card: SavedCard) {
		const detail = card.characterDetails[char];
		if (detail) {
			selectedCharacter = detail;
			selectedWord = card.word;
			selectedCardDetails = card.characterDetails;
			modalOpen = true;
		}
	}

	function closeModal() {
		modalOpen = false;
		selectedCharacter = null;
		selectedWord = null;
		selectedCardDetails = {};
	}

	function removeCard(card: SavedCard) {
		savedCards.update(cards =>
			cards.filter(c => !(c.word.word === card.word.word && c.word.pinyin === card.word.pinyin))
		);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && modalOpen) {
			closeModal();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<button class="back-button" onclick={() => goto('/')} title="Back to parser">
	<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
		<path d="M19 12H5M12 19l-7-7 7-7"></path>
	</svg>
</button>

<main>
	<header>
		<h1>Saved Words</h1>
		<p class="subtitle">Your collection of saved vocabulary</p>
	</header>

	{#if $savedCards.length === 0}
		<div class="empty-state">
			<p>No saved words yet.</p>
			<p>Go back to the parser and click the bookmark icon on any word to save it.</p>
			<button class="back-to-parser" onclick={() => goto('/')}>
				Go to Parser
			</button>
		</div>
	{:else}
		<section class="result-section">
			<div class="words-grid">
				{#each $savedCards as card}
					<div class="word-card">
						<span class="type-badge">{getTypeLabel(card.word.type)}</span>
						<div class="word-chinese">
							{#each card.word.word.split('') as char}
								<button
									class="char-button"
									onclick={() => openCharacterModal(char, card)}
									title="Click to see radical composition"
								>
									{char}
								</button>
							{/each}
						</div>
						<div class="word-pinyin">{card.word.pinyin}</div>
						<div class="word-meaning">{card.word.meaning}</div>
						<button
							class="save-button saved"
							title="Remove from saved"
							onclick={() => removeCard(card)}
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
								<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
							</svg>
						</button>
					</div>
				{/each}
			</div>
		</section>
	{/if}
</main>

<!-- Character Detail Modal -->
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

<style>
	.back-button {
		all: unset;
		position: fixed;
		top: 24px;
		left: 24px;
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

	.back-button:hover {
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

	.empty-state {
		text-align: center;
		padding: 64px 24px;
		color: #666;
	}

	.empty-state p {
		margin-bottom: 16px;
		font-size: 16px;
	}

	.back-to-parser {
		margin-top: 24px;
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

	.back-to-parser:hover {
		background: #fff;
		color: #000;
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

	.save-button.saved {
		color: #000;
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
</style>
