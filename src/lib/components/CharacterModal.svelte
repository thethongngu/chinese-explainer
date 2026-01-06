<script lang="ts">
	import type { CharacterDetail, ParsedWord } from '$lib/types';

	interface Props {
		open: boolean;
		character: CharacterDetail | null;
		word: ParsedWord | null;
		isSaved: boolean;
		onClose: () => void;
		onToggleSave: () => void;
	}

	let { open, character, word, isSaved, onClose, onToggleSave }: Props = $props();
</script>

{#if open && character && word}
	<div class="modal-overlay" onclick={onClose} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && onClose()}>
		<div class="modal-card" onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" tabindex="-1">
			<button
				class="modal-save"
				class:saved={isSaved}
				onclick={onToggleSave}
				aria-label={isSaved ? "Remove from saved" : "Save word"}
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" stroke-width="2">
					<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
				</svg>
			</button>
			<button class="modal-close" onclick={onClose} aria-label="Close modal">&times;</button>

			<div class="modal-header">
				<div class="modal-character">{character.character}</div>
				<div class="modal-pinyin">{character.pinyin}</div>
				<div class="modal-meaning">{character.meaning}</div>
			</div>

			<div class="modal-section">
				<h3>Radical Composition</h3>
				<div class="radicals-list">
					{#each character.radicals as radical}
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
				<h3>Role in「{word.word}」</h3>
				<p class="contribution-text">{character.contribution}</p>
			</div>
		</div>
	</div>
{/if}

<style>
	h3 {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin-bottom: 16px;
		color: #000;
	}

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

	.modal-save {
		all: unset;
		position: absolute;
		top: 16px;
		left: 16px;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		color: #999;
		transition: color 0.15s;
	}

	.modal-save:hover {
		color: #000;
	}

	.modal-save.saved {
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
