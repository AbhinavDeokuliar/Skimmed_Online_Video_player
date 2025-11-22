class SegmentVideoPlayer {
	constructor() {
		this.player = null;
		this.nameSection = null; // {start, end} for name recitation section
		this.customerSegments = []; // specific customer segments within name section
		this.isPlaying = false;
		this.videoId = "";
		this.customerName = "";
		this.progressInterval = null;
		this.checkInterval = null;
		this.inNameSection = false;
		this.currentCustomerSegmentIndex = 0;
		this.isDragging = false;
		this.progressBar = null;

		this.initializeElements();
		this.bindEvents();
	}

	initializeElements() {
		this.elements = {
			youtubeUrl: document.getElementById("youtube-url"),
			nameSectionInput: document.getElementById("name-section-input"),
			customerSegments: document.getElementById("customer-segments"),
			customerName: document.getElementById("customer-name"),
			loadVideo: document.getElementById("load-video"),
			playVideo: document.getElementById("play-video"),
			pauseVideo: document.getElementById("pause-video"),
			resetPlayer: document.getElementById("reset-player"),
			currentSegment: document.getElementById("current-segment"),
			progressFill: document.getElementById("progress-fill"),
			timeDisplay: document.getElementById("time-display"),
			segmentsDisplay: document.getElementById("segments-display"),
			progressBar: document.getElementById("progress-bar"),
		};

		this.progressBar = this.elements.progressBar;
	}

	bindEvents() {
		this.elements.loadVideo.addEventListener("click", () => this.loadVideo());
		this.elements.playVideo.addEventListener("click", () => this.playVideo());
		this.elements.pauseVideo.addEventListener("click", () =>
			this.pauseVideo()
		);
		this.elements.resetPlayer.addEventListener("click", () =>
			this.resetPlayer()
		);

		// Timeline scrubbing events
		this.elements.progressBar.addEventListener("click", (e) =>
			this.handleProgressClick(e)
		);
		this.elements.progressBar.addEventListener("mousedown", (e) =>
			this.handleProgressMouseDown(e)
		);
		document.addEventListener("mousemove", (e) =>
			this.handleProgressMouseMove(e)
		);
		document.addEventListener("mouseup", () => this.handleProgressMouseUp());

		// Touch events for mobile
		this.elements.progressBar.addEventListener("touchstart", (e) =>
			this.handleProgressTouchStart(e)
		);
		document.addEventListener("touchmove", (e) =>
			this.handleProgressTouchMove(e)
		);
		document.addEventListener("touchend", () =>
			this.handleProgressTouchEnd()
		);
	}

	extractVideoId(url) {
		const regex =
			/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
		const match = url.match(regex);
		return match ? match[1] : null;
	}

	convertTimeToSeconds(timeStr) {
		timeStr = timeStr.trim();

		// Check if it's in MM:SS or H:MM:SS format
		if (timeStr.includes(":")) {
			const parts = timeStr.split(":").map((part) => parseInt(part, 10));

			if (parts.length === 2) {
				// MM:SS format
				const [minutes, seconds] = parts;
				if (isNaN(minutes) || isNaN(seconds) || seconds >= 60) {
					throw new Error("Invalid time format");
				}
				return minutes * 60 + seconds;
			} else if (parts.length === 3) {
				// H:MM:SS format
				const [hours, minutes, seconds] = parts;
				if (
					isNaN(hours) ||
					isNaN(minutes) ||
					isNaN(seconds) ||
					minutes >= 60 ||
					seconds >= 60
				) {
					throw new Error("Invalid time format");
				}
				return hours * 3600 + minutes * 60 + seconds;
			} else {
				throw new Error("Invalid time format");
			}
		} else {
			// Assume it's in seconds
			const num = parseFloat(timeStr);
			if (isNaN(num)) throw new Error("Invalid time format");
			return num;
		}
	}

	parseNameSection(sectionText) {
		try {
			const [startStr, endStr] = sectionText.trim().split("-");

			const start = this.convertTimeToSeconds(startStr);
			const end = this.convertTimeToSeconds(endStr);

			if (start >= end)
				throw new Error("Start time must be less than end time");
			return { start, end };
		} catch (error) {
			this.showMessage(
				"Invalid name section format. Use: start-end (e.g., 8:20-9:50 or 500-590)",
				"error"
			);
			return null;
		}
	}

	parseCustomerSegments(segmentsText) {
		try {
			const segments = segmentsText.split(",").map((segment) => {
				const [startStr, endStr] = segment.trim().split("-");

				const start = this.convertTimeToSeconds(startStr);
				const end = this.convertTimeToSeconds(endStr);

				if (start >= end)
					throw new Error("Start time must be less than end time");
				return { start, end };
			});

			// Sort segments by start time
			segments.sort((a, b) => a.start - b.start);
			return segments;
		} catch (error) {
			this.showMessage(
				"Invalid customer segments format. Use: start-end, start-end (e.g., 9:15-9:20, 9:35-9:40 or 555-560, 575-580)",
				"error"
			);
			return null;
		}
	}

	loadVideo() {
		const url = this.elements.youtubeUrl.value.trim();
		const nameSectionText = this.elements.nameSectionInput.value.trim();
		const customerSegmentsText = this.elements.customerSegments.value.trim();

		if (!url || !nameSectionText || !customerSegmentsText) {
			this.showMessage(
				"Please enter YouTube URL, name section, and customer segments",
				"error"
			);
			return;
		}

		this.videoId = this.extractVideoId(url);
		if (!this.videoId) {
			this.showMessage("Invalid YouTube URL format", "error");
			return;
		}

		this.nameSection = this.parseNameSection(nameSectionText);
		if (!this.nameSection) return;

		this.customerSegments = this.parseCustomerSegments(customerSegmentsText);
		if (!this.customerSegments) return;

		// Validate that customer segments are within name section
		const invalidSegments = this.customerSegments.filter(
			(seg) =>
				seg.start < this.nameSection.start || seg.end > this.nameSection.end
		);

		if (invalidSegments.length > 0) {
			this.showMessage(
				"Customer segments must be within the name section timeframe",
				"error"
			);
			return;
		}

		this.customerName = this.elements.customerName.value.trim();

		if (this.player) {
			this.player.loadVideoById(this.videoId);
		} else {
			this.initializeYouTubePlayer();
		}

		this.displaySegments();
		this.elements.playVideo.disabled = false;
		this.showMessage("Video loaded successfully!", "success");
	}

	initializeYouTubePlayer() {
		this.player = new YT.Player("player", {
			height: "400",
			width: "100%",
			videoId: this.videoId,
			playerVars: {
				playsinline: 1,
				controls: 0,
				disablekb: 1,
				fs: 0,
				modestbranding: 1,
			},
			events: {
				onReady: (event) => this.onPlayerReady(event),
				onStateChange: (event) => this.onPlayerStateChange(event),
			},
		});
	}

	onPlayerReady(event) {
		console.log("Player ready");
	}

	onPlayerStateChange(event) {
		if (event.data === YT.PlayerState.PLAYING) {
			this.startProgressTracking();
			this.startVideoMonitoring();
		} else if (
			event.data === YT.PlayerState.PAUSED ||
			event.data === YT.PlayerState.ENDED
		) {
			this.stopProgressTracking();
			this.stopVideoMonitoring();
		}
	}

	playVideo() {
		if (!this.customerSegments.length) {
			this.showMessage("No customer segments to monitor", "error");
			return;
		}

		this.isPlaying = true;
		this.elements.playVideo.disabled = true;
		this.elements.pauseVideo.disabled = false;
		this.inNameSection = false;
		this.currentCustomerSegmentIndex = 0;

		const customerText = this.customerName ? ` for ${this.customerName}` : "";
		this.elements.currentSegment.textContent = `Playing video${customerText} - will show customer segments during name section`;

		this.player.seekTo(0, true);
		this.player.playVideo();
	}

	startVideoMonitoring() {
		this.checkInterval = setInterval(() => {
			if (!this.isPlaying) return;

			const currentTime = this.player.getCurrentTime();

			// Check if we're entering the name section
			if (
				!this.inNameSection &&
				currentTime >= this.nameSection.start &&
				currentTime < this.nameSection.end
			) {
				this.enterNameSection();
			}

			// Check if we're in name section and need to manage customer segments
			if (this.inNameSection) {
				this.handleNameSectionPlayback(currentTime);
			}

			// Check if we've exited the name section
			if (this.inNameSection && currentTime >= this.nameSection.end) {
				this.exitNameSection();
			}
		}, 100);
	}

	stopVideoMonitoring() {
		if (this.checkInterval) {
			clearInterval(this.checkInterval);
		}
	}

	enterNameSection() {
		this.inNameSection = true;
		this.currentCustomerSegmentIndex = 0;

		const customerText = this.customerName ? ` for ${this.customerName}` : "";
		this.elements.currentSegment.textContent = `Entered name section${customerText} - playing customer segments only`;

		// Jump to first customer segment
		this.playNextCustomerSegment();
	}

	handleNameSectionPlayback(currentTime) {
		if (this.currentCustomerSegmentIndex >= this.customerSegments.length) {
			// No more customer segments, jump to end of name section
			this.player.seekTo(this.nameSection.end, true);
			return;
		}

		const currentSegment =
			this.customerSegments[this.currentCustomerSegmentIndex];

		// If we've finished the current customer segment
		if (currentTime >= currentSegment.end) {
			this.currentCustomerSegmentIndex++;
			this.playNextCustomerSegment();
		}
	}

	playNextCustomerSegment() {
		if (this.currentCustomerSegmentIndex >= this.customerSegments.length) {
			// No more segments, jump to end of name section
			this.player.seekTo(this.nameSection.end, true);
			return;
		}

		const segment = this.customerSegments[this.currentCustomerSegmentIndex];
		const customerText = this.customerName ? ` (${this.customerName})` : "";

		this.elements.currentSegment.textContent = `Playing customer segment ${
			this.currentCustomerSegmentIndex + 1
		}/${this.customerSegments.length}${customerText}: ${this.formatTime(
			segment.start
		)} - ${this.formatTime(segment.end)}`;

		this.updateSegmentDisplay();
		this.player.seekTo(segment.start, true);
	}

	exitNameSection() {
		this.inNameSection = false;
		const customerText = this.customerName ? ` for ${this.customerName}` : "";
		this.elements.currentSegment.textContent = `Exited name section${customerText} - continuing normal video playback`;
	}

	pauseVideo() {
		this.isPlaying = false;
		this.player.pauseVideo();
		this.elements.playVideo.disabled = false;
		this.elements.pauseVideo.disabled = true;
		this.stopVideoMonitoring();
		this.stopProgressTracking();
	}

	resetPlayer() {
		this.isPlaying = false;
		this.currentCustomerSegmentIndex = 0;
		this.inNameSection = false;

		if (this.player) {
			this.player.stopVideo();
		}

		this.stopVideoMonitoring();
		this.stopProgressTracking();

		this.elements.playVideo.disabled = true;
		this.elements.pauseVideo.disabled = true;
		this.elements.currentSegment.textContent = "Current Segment: None";
		this.elements.progressFill.style.width = "0%";
		this.elements.timeDisplay.textContent = "00:00 / 00:00";
		this.elements.segmentsDisplay.innerHTML = "";

		// Clear inputs
		this.elements.youtubeUrl.value = "";
		this.elements.nameSectionInput.value = "";
		this.elements.customerSegments.value = "";
		this.elements.customerName.value = "";

		this.customerSegments = [];
		this.nameSection = null;
		this.videoId = "";
		this.customerName = "";

		this.showMessage("Player reset successfully", "success");
	}

	displaySegments() {
		this.elements.segmentsDisplay.innerHTML = "";
		this.customerSegments.forEach((segment, index) => {
			const li = document.createElement("li");
			li.textContent = `${this.formatTime(
				segment.start
			)} - ${this.formatTime(segment.end)}`;
			li.dataset.index = index;
			this.elements.segmentsDisplay.appendChild(li);
		});
	}

	updateSegmentDisplay() {
		const items = this.elements.segmentsDisplay.querySelectorAll("li");
		items.forEach((item, index) => {
			item.classList.toggle(
				"active",
				index === this.currentCustomerSegmentIndex
			);
		});
	}

	handleProgressClick(event) {
		if (!this.player || !this.player.getDuration()) return;

		event.preventDefault();
		this.seekToPosition(event);
	}

	handleProgressMouseDown(event) {
		if (!this.player || !this.player.getDuration()) return;

		event.preventDefault();
		this.isDragging = true;
		this.elements.progressBar.style.cursor = "grabbing";
		this.seekToPosition(event);
	}

	handleProgressMouseMove(event) {
		if (!this.isDragging) return;

		event.preventDefault();
		this.seekToPosition(event);
	}

	handleProgressMouseUp() {
		if (this.isDragging) {
			this.isDragging = false;
			this.elements.progressBar.style.cursor = "pointer";
		}
	}

	handleProgressTouchStart(event) {
		if (!this.player || !this.player.getDuration()) return;

		event.preventDefault();
		this.isDragging = true;
		this.seekToPosition(event.touches[0]);
	}

	handleProgressTouchMove(event) {
		if (!this.isDragging) return;

		event.preventDefault();
		this.seekToPosition(event.touches[0]);
	}

	handleProgressTouchEnd() {
		this.isDragging = false;
	}

	seekToPosition(event) {
		const rect = this.elements.progressBar.getBoundingClientRect();
		const clickX = event.clientX - rect.left;
		const percentage = Math.max(0, Math.min(1, clickX / rect.width));

		const duration = this.player.getDuration();
		const seekTime = duration * percentage;

		// Update progress immediately for responsive feedback
		this.elements.progressFill.style.width = `${percentage * 100}%`;
		this.elements.timeDisplay.textContent = `${this.formatTime(
			seekTime
		)} / ${this.formatTime(duration)}`;

		// Seek to the position
		this.player.seekTo(seekTime, true);

		// Reset name section tracking if seeking outside name section
		if (
			this.nameSection &&
			(seekTime < this.nameSection.start || seekTime > this.nameSection.end)
		) {
			if (this.inNameSection) {
				this.inNameSection = false;
				this.currentCustomerSegmentIndex = 0;
				const customerText = this.customerName
					? ` for ${this.customerName}`
					: "";
				this.elements.currentSegment.textContent = `Manual seek - outside name section${customerText}`;
			}
		}
	}

	startProgressTracking() {
		this.stopProgressTracking();

		this.progressInterval = setInterval(() => {
			if (this.player && !this.isDragging) {
				const currentTime = this.player.getCurrentTime();
				const duration = this.player.getDuration();

				if (
					this.inNameSection &&
					this.currentCustomerSegmentIndex < this.customerSegments.length
				) {
					const segment =
						this.customerSegments[this.currentCustomerSegmentIndex];
					const segmentProgress =
						(currentTime - segment.start) / (segment.end - segment.start);
					const clampedProgress = Math.max(
						0,
						Math.min(100, segmentProgress * 100)
					);

					this.elements.progressFill.style.width = `${clampedProgress}%`;
					this.elements.timeDisplay.textContent = `${this.formatTime(
						currentTime
					)} / ${this.formatTime(segment.end)}`;
				} else if (duration > 0) {
					const overallProgress = (currentTime / duration) * 100;
					this.elements.progressFill.style.width = `${overallProgress}%`;
					this.elements.timeDisplay.textContent = `${this.formatTime(
						currentTime
					)} / ${this.formatTime(duration)}`;
				}
			}
		}, 500);
	}

	stopProgressTracking() {
		if (this.progressInterval) {
			clearInterval(this.progressInterval);
			this.progressInterval = null;
		}
	}

	formatTime(seconds) {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins.toString().padStart(2, "0")}:${secs
			.toString()
			.padStart(2, "0")}`;
	}

	showMessage(text, type) {
		// Remove existing messages
		const existingMessages = document.querySelectorAll(".message");
		existingMessages.forEach((msg) => msg.remove());

		const message = document.createElement("div");
		message.className = `message ${type}`;
		message.textContent = text;

		const controls = document.querySelector(".controls");
		controls.appendChild(message);

		// Auto remove after 5 seconds
		setTimeout(() => {
			if (message.parentNode) {
				message.remove();
			}
		}, 5000);
	}
}

// Initialize YouTube API
function onYouTubeIframeAPIReady() {
	window.videoPlayer = new SegmentVideoPlayer();
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
	// If YouTube API is already loaded
	if (window.YT && window.YT.Player) {
		window.videoPlayer = new SegmentVideoPlayer();
	}
});

// Example usage data for testing
function loadExample() {
	const player = window.videoPlayer;
	if (player) {
		player.elements.youtubeUrl.value =
			"https://www.youtube.com/watch?v=dQw4w9WgXcQ";
		player.elements.nameSectionInput.value = "8:20-9:50";
		player.elements.customerSegments.value = "9:15-9:20, 9:35-9:40";
		player.elements.customerName.value = "John Doe";
	}
}

// Add example button after page loads
document.addEventListener("DOMContentLoaded", function () {
	setTimeout(() => {
		const buttonGroup = document.querySelector(".button-group");
		const exampleBtn = document.createElement("button");
		exampleBtn.textContent = "Load Example";
		exampleBtn.className = "btn btn-secondary";
		exampleBtn.onclick = loadExample;
		buttonGroup.appendChild(exampleBtn);
	}, 1000);
});
