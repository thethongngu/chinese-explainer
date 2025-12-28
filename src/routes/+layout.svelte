<script lang="ts">
	let { children } = $props();
</script>

<svelte:head>
	<title>Chinese Sentence Parser</title>
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
</svelte:head>

{@render children()}

<style>
	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}

	:global(body) {
		font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
		background: #ffffff;
		color: #000000;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
	}

	:global(::selection) {
		background: #000000;
		color: #ffffff;
	}
</style>
