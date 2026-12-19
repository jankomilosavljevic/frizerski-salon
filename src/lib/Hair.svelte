<script lang="ts" module>
	/**
	 * Ilustracija guste talasaste kose: tanke vlasi preko pune podloge.
	 * Sve prate isti talas sa blagim pomerajem, a odsjaj je preliv duž vlasi.
	 * Boje dolaze iz CSS promenljivih --h0 (senka) do --h4 (odsjaj), pa se
	 * nijansa menja bez novog crtanja.
	 */
	const COUNT = 170;
	const noise = (n: number) => {
		const v = Math.sin(n * 12.9898) * 43758.5453;
		return v - Math.floor(v);
	};

	/** Položaj vlasi sa početkom u x0 na visini y. */
	function xAt(x0: number, y: number): number {
		const wave = (34 + y * 0.028) * Math.sin(y / 92 + x0 * 0.0075);
		// Skuplja susedne vlasi u pramenove
		const lock = 17 * Math.sin(x0 * 0.062 + y / 260) + 7 * Math.sin(x0 * 0.15 - y / 190);
		return x0 + wave + lock - y * 0.05;
	}

	function line(x0: number, drift = 0): string {
		const pts: [number, number][] = [];
		for (let y = -60; y <= 1080; y += 60) {
			pts.push([Math.round(xAt(x0, y) + drift * Math.sin(y / 210 + x0)), y]);
		}
		let d = `M${pts[0]}`;
		for (let k = 1; k < pts.length - 1; k++) {
			const [x, y] = pts[k];
			const [nx, ny] = pts[k + 1];
			d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
		}
		return d;
	}

	const base = `${line(150)}L1100 1100L1100 -60Z`;

	const strands = Array.from({ length: COUNT }, (_, i) => {
		// Korak 67 meša redosled crtanja, pa se vlasi prepliću.
		const n = (i * 67) % COUNT;
		const loose = n < 5;
		return {
			d: line(loose ? 104 + n * 9 : 146 + (n - 5) * 5.1, loose ? 16 : 5),
			shine: Math.floor(noise(n + 1) * 4),
			width: loose ? 1.6 : Math.round((2 + noise(n + 50) * 5) * 10) / 10
		};
	});

	// Četiri preliva sa različito pomerenim odsjajem
	const gradients = [
		[1, 2, 4, 2, 1, 3, 2, 0],
		[0, 2, 3, 3, 1, 2, 3, 1],
		[0, 1, 2, 1, 0, 1, 1, 0],
		[1, 3, 3, 1, 1, 4, 2, 1]
	];
</script>

<svg viewBox="0 0 820 1000" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
	<defs>
		{#each gradients as tones, g (g)}
			<linearGradient
				id="vlas-{g}"
				gradientUnits="userSpaceOnUse"
				x1="0"
				y1="0"
				x2="-160"
				y2="1000"
			>
				{#each tones as tone, k (k)}
					<stop offset={k / (tones.length - 1)} style="stop-color:var(--h{tone})" />
				{/each}
			</linearGradient>
		{/each}
	</defs>
	<path d={base} class="base" />
	{#each strands as s, i (i)}
		<path d={s.d} stroke="url(#vlas-{s.shine})" stroke-width={s.width} />
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		/* Tanke vlasi smeju da izađu preko leve ivice, ali ne i preko teksta iznad */
		overflow: visible;
		clip-path: inset(0 0 0 -80px);
	}
	path {
		fill: none;
		stroke-linecap: round;
	}
	.base {
		fill: var(--h1);
	}
	stop,
	.base {
		transition:
			stop-color 0.5s,
			fill 0.5s;
	}
</style>
