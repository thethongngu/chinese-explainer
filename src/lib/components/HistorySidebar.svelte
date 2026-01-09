<script lang="ts">
	import type { ParsedWord, CharacterDetail, LyricLine } from '$lib/types';

	export interface HistoryItem {
		id: string;
		query: string;
		type: 'text' | 'video';
		words: ParsedWord[];
		characters: Record<string, CharacterDetail>;
		lyrics?: LyricLine[];
		videoId?: string;
		timestamp: number;
	}

	interface Props {
		open: boolean;
		history: HistoryItem[];
		onClose: () => void;
		onLoad: (item: HistoryItem) => void;
		onDelete: (id: string) => void;
		onClear: () => void;
	}

	let { open, history, onClose, onLoad, onDelete, onClear }: Props = $props();

	function handleDelete(id: string, event: MouseEvent) {
		event.stopPropagation();
		onDelete(id);
	}
</script>

{#if open}
	<div class="sidebar-overlay" onclick={onClose} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && onClose()}></div>
	<aside class="history-sidebar">
		<div class="sidebar-header">
			<h2>History</h2>
			<button class="sidebar-close" onclick={onClose} aria-label="Close history">&times;</button>
		</div>
		<div class="sidebar-content">
			{#if history.length === 0}
				<p class="empty-history">No history yet</p>
			{:else}
				<div class="history-list">
					{#each history as item}
						<div class="history-item" class:video={item.type === 'video'} role="button" tabindex="0" onclick={() => onLoad(item)} onkeydown={(e) => e.key === 'Enter' && onLoad(item)}>
							<span class="history-query">
								{#if item.type === 'video'}
									<svg class="video-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
										<polygon points="5 3 19 12 5 21 5 3"></polygon>
									</svg>
								{/if}
								{item.type === 'video' ? `Video: ${item.videoId}` : item.query}
							</span>
							<span class="history-meta">
								<span class="history-date">{new Date(item.timestamp).toLocaleDateString()}</span>
								<button class="history-delete" onclick={(e) => handleDelete(item.id, e)} title="Delete">
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<line x1="18" y1="6" x2="6" y2="18"></line>
										<line x1="6" y1="6" x2="18" y2="18"></line>
									</svg>
								</button>
							</span>
						</div>
					{/each}
				</div>
				<button class="clear-history-button" onclick={onClear}>Clear All</button>
			{/if}
		</div>
	</aside>
{/if}

<style>
	.sidebar-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.3);
		z-index: 900;
		animation: fadeIn 0.2s ease;
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	.history-sidebar {
		position: fixed;
		top: 0;
		left: 0;
		width: 320px;
		height: 100vh;
		background: #fff;
		border-right: 2px solid #000;
		z-index: 1000;
		display: flex;
		flex-direction: column;
		animation: slideIn 0.2s ease;
	}

	@keyframes slideIn {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(0);
		}
	}

	.sidebar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
		border-bottom: 1px solid #eee;
	}

	.sidebar-header h2 {
		font-size: 18px;
		font-weight: 600;
		margin: 0;
		color: #000;
		text-transform: none;
		letter-spacing: normal;
	}

	.sidebar-close {
		all: unset;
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

	.sidebar-close:hover {
		color: #000;
	}

	.sidebar-content {
		flex: 1;
		overflow-y: auto;
		padding: 16px;
	}

	.empty-history {
		text-align: center;
		color: #999;
		font-size: 14px;
		padding: 40px 20px;
	}

	.history-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.history-item {
		all: unset;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px 16px;
		border: 1px solid #eee;
		cursor: pointer;
		transition: all 0.15s ease;
		text-align: left;
		box-sizing: border-box;
	}

	.history-item:hover {
		border-color: #000;
		background: #fafafa;
	}

	.history-query {
		font-size: 16px;
		font-weight: 500;
		color: #000;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.video-icon {
		flex-shrink: 0;
		color: #666;
	}

	.history-item.video {
		background: #fafafa;
	}

	.history-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.history-date {
		font-size: 12px;
		color: #999;
	}

	.history-delete {
		all: unset;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		color: #ccc;
		cursor: pointer;
		transition: color 0.15s;
	}

	.history-delete:hover {
		color: #ef4444;
	}

	.clear-history-button {
		all: unset;
		box-sizing: border-box;
		display: block;
		width: 100%;
		margin-top: 16px;
		padding: 12px;
		text-align: center;
		font-size: 12px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #999;
		border: 1px solid #eee;
		cursor: pointer;
		transition: all 0.15s;
	}

	.clear-history-button:hover {
		color: #ef4444;
		border-color: #ef4444;
	}
</style>
