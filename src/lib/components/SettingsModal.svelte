<script lang="ts">
	interface Props {
		open: boolean;
		apiKey: string;
		nativeLanguage: string;
		languageOptions: string[];
		model: string;
		modelOptions: { value: string; label: string }[];
		onClose: () => void;
		onSave: (apiKey: string, nativeLanguage: string, model: string) => void;
	}

	let { open, apiKey, nativeLanguage, languageOptions, model, modelOptions, onClose, onSave }: Props = $props();

	let localApiKey = $state('');
	let localLanguage = $state('');
	let localModel = $state('');

	$effect(() => {
		localApiKey = apiKey;
		localLanguage = nativeLanguage;
		localModel = model;
	});

	function handleSave() {
		onSave(localApiKey, localLanguage, localModel);
	}
</script>

{#if open}
	<div class="modal-overlay" onclick={onClose} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && onClose()}>
		<div class="modal-card settings-modal" onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" tabindex="-1">
			<button class="modal-close" onclick={onClose} aria-label="Close settings">&times;</button>

			<div class="modal-header">
				<h2 class="settings-title">Settings</h2>
			</div>

			<div class="modal-section">
				<h3>Gemini API Key</h3>
				<input
					type="password"
					class="api-input"
					bind:value={localApiKey}
					placeholder="Enter your API key"
				/>
				<p class="api-hint">Get your API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a></p>
			</div>

			<div class="modal-section">
				<h3>Native Language</h3>
				<select class="language-select" bind:value={localLanguage}>
					{#each languageOptions as lang}
						<option value={lang}>{lang}</option>
					{/each}
				</select>
				<p class="api-hint">Explanations will be shown in this language</p>
			</div>

			<div class="modal-section">
				<h3>Model</h3>
				<select class="language-select" bind:value={localModel}>
					{#each modelOptions as opt}
						<option value={opt.value}>{opt.label}</option>
					{/each}
				</select>
				<p class="api-hint">Select the Gemini model to use</p>
			</div>

			<div class="modal-section">
				<button class="save-api-button" onclick={handleSave}>
					Save
				</button>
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

	.modal-header {
		padding: 40px 32px 32px;
		text-align: center;
		border-bottom: 1px solid #eee;
	}

	.modal-section {
		padding: 24px 32px;
		border-bottom: 1px solid #eee;
	}

	.modal-section:last-child {
		border-bottom: none;
	}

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
		box-sizing: border-box;
	}

	.api-input:focus {
		box-shadow: 3px 3px 0 #000;
	}

	.api-input::placeholder {
		color: #999;
	}

	.language-select {
		width: 100%;
		padding: 14px 16px;
		font-size: 14px;
		font-family: inherit;
		border: 2px solid #000;
		background: #fff;
		outline: none;
		cursor: pointer;
		transition: box-shadow 0.2s;
		appearance: none;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23000' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 16px center;
		box-sizing: border-box;
	}

	.language-select:focus {
		box-shadow: 3px 3px 0 #000;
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
