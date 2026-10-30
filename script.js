const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

let player;
let checkTimeInterval;

const startTime = 10;
const pauseTime = 20;

const playSceneBtn = document.getElementById('play-scene-btn');
const volumeSlider = document.getElementById('volume-slider');

function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
        videoId: 'KdhwopvTf18',
        playerVars: {
            'autoplay': 0,
            'controls': 0,
            'disablekb': 1,
            'rel': 0,
            'fs': 0,
            'modestbranding': 1,
            'origin': window.location.origin
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange
        }
    });
}

function onPlayerReady(event) {
    console.log("Odtwarzacz gotowy.");
}

playSceneBtn.addEventListener('click', () => {
    if (player) {
        clearInterval(checkTimeInterval);
        player.unMute();
        player.setVolume(volumeSlider.value);
        player.seekTo(startTime);
        player.playVideo();
    }
});

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        clearInterval(checkTimeInterval);
        checkTimeInterval = setInterval(checkVideoTime, 100);
    } else {
        clearInterval(checkTimeInterval);
    }
}

function checkVideoTime() {
    if (player && typeof player.getCurrentTime === 'function') {
        const currentTime = player.getCurrentTime();
        
        if (currentTime >= pauseTime) {
            player.pauseVideo();
            clearInterval(checkTimeInterval);
            console.log("Koniec fragmentu!");
        }
    }
}

volumeSlider.addEventListener('input', (e) => {
    if (player && typeof player.setVolume === 'function') {
        player.setVolume(e.target.value);
    }
});