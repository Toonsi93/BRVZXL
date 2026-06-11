// =============================================
// CONFIGURATION DU PROFIL (Modifiez ces valeurs)
// =============================================
const CONFIG = {
    avatarUrl: "https://i.pinimg.com/originals/03/6b/29/036b2969dcd09ae9d16515681632121a.gif", // URL de la photo de profil
    bannerUrl: "https://cdn.discordapp.com/attachments/1284956980141756470/1514424493781811310/telecharge_1.gif?ex=6a2b5137&is=6a29ffb7&hm=ba9840ca26504e245aabe3d7cc62c5a257047fdafa34d13eb275356b469d7199&", // URL de la bannière
    backgroundVideoUrl: "https://cdn.discordapp.com/attachments/1284956980141756470/1514449470706684035/video.mp4?ex=6a2b687a&is=6a2a16fa&hm=3e68fd5e852578dd9f105256622088b9f045cbddecde4418ecdd18da7ad67c3d&", // URL de la vidéo de fond
    decorationUrl: "decoration.png", // URL de l'image de décoration
    cursorUrl: "cursor.webp", // URL du curseur personnalisé
    
    // Réseaux Sociaux
    socials: {
        discord: "https://discord.gg/58yk9wqUeP",
        twitch: "https://twitch.tv/",
        youtube: "https://www.youtube.com/@BRVZILL",
        tiktok: "https://tiktok.com/@brvzil_tiktok"
    },

    // Musiques
    playlist: [
        {
            title: "Passando de Radin",
            artist: "BRVZXL",
            cover: "https://i.pinimg.com/originals/5a/a4/90/5aa490a1dba7dc1c369e81ca51a5b1a7.gif",
            src: "https://cdn.discordapp.com/attachments/1284956980141756470/1514469055724126278/TikDownloader.io_7635868652620893461.mp3?ex=6a2b7ab8&is=6a2a2938&hm=5a6d5d484e752d5e9d25396c6271df8af7a4f850c8f692a7480771ea3d18adbd&" // MP3 ou lien YouTube
        }
        ,
        {
            title: "EDLK - Mi Angel (En Vivo)",
            artist: "BRVZXL",
            cover: "https://i.pinimg.com/originals/05/fa/15/05fa1531775ea72098adff8478328d57.gif",
            src: "https://cdn.discordapp.com/attachments/1284956980141756470/1514448978224218343/video_1.mp3?ex=6a2b6805&is=6a2a1685&hm=4867a9f32dbb75ce741199cb6ca26b10d6c0d77a4e3a1856b89663b1be54a475&" // MP3 ou lien YouTube
        }
        
    ]
};

// =============================================
// ÉLÉMENTS DOM
// =============================================
const enterBtn = document.getElementById('enter-btn');
const enterScreen = document.getElementById('enter-screen');
const container = document.getElementById('main-container');
const playBtn = document.getElementById('play-btn');
const progressArea = document.getElementById('progress-area');
const progressBar = document.getElementById('progress-bar');
const bgVideo = document.getElementById('bg-video');

// =============================================
// PLAYLIST AUDIO
// =============================================
const playlist = CONFIG.playlist;
let trackIndex = 0;
let audio = new Audio();
audio.volume = 0.5;
let ytPlayer;
let isYoutube = false;

// Charger l'API YouTube
const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

window.onYouTubeIframeAPIReady = function() {
    ytPlayer = new YT.Player('youtube-player', {
        height: '0',
        width: '0',
        videoId: '',
        playerVars: { 'autoplay': 0, 'controls': 0, 'disablekb': 1 },
        events: {
            'onStateChange': (event) => {
                if (event.data === YT.PlayerState.ENDED) nextTrack();
            }
        }
    });
};

function getYoutubeId(url) {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// =============================================
// CONFIGURATION DISCORD
// =============================================
const DISCORD_USER_ID = '742341212253585428';

// =============================================
// CONFIGURATION STOCKAGE LOCAL
// =============================================
const STORAGE_KEY = 'brvzil_admin_settings';
const COUNTER_KEY = 'brvzil_enter_counter';

// =============================================
// FONCTIONS DE CHARGEMENT DES PARAMÈTRES
// =============================================

/**
 * Charge les paramètres personnalisés depuis le localStorage
 * et les applique à l'interface
 */
function loadCustomSettings() {
    // Appliquer d'abord les valeurs par défaut de CONFIG
    const profileImg = document.querySelector('.profile-image');
    if (profileImg) profileImg.src = CONFIG.avatarUrl;
    
    document.documentElement.style.setProperty('--banner-url', `url('${CONFIG.bannerUrl}')`);
    
    const decoration = document.querySelector('.profile-decoration');
    if (decoration) decoration.style.backgroundImage = `url('${CONFIG.decorationUrl}')`;
    
    if (CONFIG.cursorUrl) {
        document.documentElement.style.setProperty('--cursor-url', `url('${CONFIG.cursorUrl}')`);
        const applyCursor = () => {
            const pointerStyle = `url('${CONFIG.cursorUrl}'), pointer`;
            const interactives = document.querySelectorAll('a, button, .social-item, .enter-btn, .progress-area, .btn-ctrl');
            interactives.forEach(el => el.style.setProperty('cursor', pointerStyle, 'important'));
        };
        applyCursor();
    }

    if (bgVideo) {
        bgVideo.src = CONFIG.backgroundVideoUrl;
        bgVideo.load();
    }

    // Appliquer les liens sociaux
    if (CONFIG.socials.discord) document.getElementById('link-discord').href = CONFIG.socials.discord;
    if (CONFIG.socials.twitch) document.getElementById('link-twitch').href = CONFIG.socials.twitch;
    if (CONFIG.socials.youtube) document.getElementById('link-youtube').href = CONFIG.socials.youtube;
    if (CONFIG.socials.tiktok) document.getElementById('link-tiktok').href = CONFIG.socials.tiktok;

    // Masquer les boutons sociaux vides
    Object.entries(CONFIG.socials).forEach(([key, url]) => {
        if (!url || url === "#") document.getElementById(`link-${key}`).style.display = 'none';
    });

    const saved = localStorage.getItem(STORAGE_KEY);
    
    if (!saved) return;
    
    try {
        const settings = JSON.parse(saved);
        
        // Appliquer l'avatar
        if (settings.avatarUrl && settings.avatarUrl.trim() !== '') {
            const profileImg = document.querySelector('.profile-image');
            if (profileImg) {
                profileImg.src = settings.avatarUrl;
            }
        }
        
        // Appliquer la bannière
        if (settings.bannerUrl && settings.bannerUrl.trim() !== '') {
            document.documentElement.style.setProperty('--banner-url', `url('${settings.bannerUrl}')`);
        }
        
        // Appliquer la décoration
        if (settings.decorationUrl && settings.decorationUrl.trim() !== '') {
            const decoration = document.querySelector('.profile-decoration');
            if (decoration) {
                decoration.style.backgroundImage = `url('${settings.decorationUrl}')`;
            }
        }
        
        // Appliquer le nom d'affichage
        if (settings.displayName && settings.displayName.trim() !== '') {
            const nameElement = document.querySelector('.name');
            if (nameElement) {
                nameElement.textContent = settings.displayName;
            }
        }
        
        // Appliquer le tag Discord
        if (settings.discordTag && settings.discordTag.trim() !== '') {
            const tagElement = document.getElementById('discord-username');
            if (tagElement) {
                tagElement.textContent = settings.discordTag;
            }
        }
        
        // Appliquer la musique (Piste 1)
        let musicChanged = false;
        
        if (settings.musicTitle && settings.musicTitle.trim() !== '') {
            playlist[0].title = settings.musicTitle;
            musicChanged = true;
        }
        
        if (settings.musicArtist && settings.musicArtist.trim() !== '') {
            playlist[0].artist = settings.musicArtist;
            musicChanged = true;
        }
        
        if (settings.musicCover && settings.musicCover.trim() !== '') {
            playlist[0].cover = settings.musicCover;
            musicChanged = true;
        }
        
        if (settings.musicFileUrl && settings.musicFileUrl.trim() !== '') {
            playlist[0].src = settings.musicFileUrl;
            musicChanged = true;
        }

        // Appliquer la musique (Piste 2)
        if (settings.music2Title && settings.music2Title.trim() !== '') {
            playlist[1].title = settings.music2Title;
            musicChanged = true;
        }
        
        if (settings.music2Artist && settings.music2Artist.trim() !== '') {
            playlist[1].artist = settings.music2Artist;
            musicChanged = true;
        }
        
        if (settings.music2Cover && settings.music2Cover.trim() !== '') {
            playlist[1].cover = settings.music2Cover;
            musicChanged = true;
        }
        
        if (settings.music2FileUrl && settings.music2FileUrl.trim() !== '') {
            playlist[1].src = settings.music2FileUrl;
            musicChanged = true;
        }

        // Appliquer les liens sociaux
        const socialMap = {
            'socialDiscord': 'link-discord',
            'socialTwitch': 'link-twitch',
            'socialYoutube': 'link-youtube',
            'socialTiktok': 'link-tiktok'
        };
        for (const [key, id] of Object.entries(socialMap)) {
            if (settings[key]) document.getElementById(id).href = settings[key];
        }

        // Appliquer le texte du footer
        if (settings.footerText) {
            document.getElementById('site-footer').textContent = settings.footerText;
        }

        // Appliquer la vidéo de fond
        if (settings.backgroundVideoUrl && settings.backgroundVideoUrl.trim() !== '') {
            const videoUrl = settings.backgroundVideoUrl;
            // On ne recharge la vidéo que si l'URL a vraiment changé
            if (bgVideo && !bgVideo.src.endsWith(videoUrl)) {
                bgVideo.src = videoUrl;
                bgVideo.load();
                bgVideo.play().catch(e => console.log('⏸️ Vidéo en attente:', e));
            }
        }
        
        // Recharger la piste actuelle si elle a été modifiée
        if (musicChanged) {
            loadTrack(trackIndex);
        }
        
        // Appliquer le curseur personnalisé
        if (settings.cursorUrl && settings.cursorUrl.trim() !== '') {
            document.documentElement.style.setProperty('--cursor-url', `url('${settings.cursorUrl}')`);
            
            // Force la mise à jour sur les éléments déjà présents
            const applyCursor = () => {
                const pointerStyle = `url('${settings.cursorUrl}'), pointer`;
                const interactives = document.querySelectorAll('a, button, .social-item, .enter-btn, .progress-area, .btn-ctrl');
                interactives.forEach(el => el.style.setProperty('cursor', pointerStyle, 'important'));
            };
            applyCursor();
            // Petit délai pour s'assurer que les éléments dynamiques (compteur) reçoivent aussi le curseur
            setTimeout(applyCursor, 100);
        }
        
        // Afficher ou masquer le compteur
        if (settings.counterVisible === true || settings.counterVisible === undefined) {
            createVisitorCounter();
        } else {
            removeVisitorCounter();
        }
        
        console.log('✅ Paramètres personnalisés chargés avec succès');
        
    } catch (error) {
        console.error('❌ Erreur lors du chargement des paramètres:', error);
    }
}

// =============================================
// FONCTIONS DU COMPTEUR DE VISITEURS
// =============================================

/**
 * Crée l'élément du compteur de visiteurs dans le statut
 */
function createVisitorCounter() {
    // Vérifier si le compteur existe déjà
    if (document.getElementById('visitor-counter')) return;
    
    // Trouver le conteneur right dans le statut
    const statusRight = document.querySelector('.status-right');
    if (!statusRight) return;
    
    // Récupérer le compte actuel
    const count = parseInt(localStorage.getItem(COUNTER_KEY) || '0');
    
    // Créer l'élément
    const counterDiv = document.createElement('div');
    counterDiv.id = 'visitor-counter';
    counterDiv.className = 'visitor-counter';
    counterDiv.innerHTML = `
        <i class="fas fa-eye"></i>
        <span class="count-number">${count.toLocaleString('fr-FR')}</span>
    `;
    
    // Insérer dans le conteneur right (à droite du statut)
    statusRight.appendChild(counterDiv);
}

/**
 * Supprime le compteur de visiteurs
 */
function removeVisitorCounter() {
    const counter = document.getElementById('visitor-counter');
    if (counter) {
        counter.remove();
    }
}

/**
 * Incrémente le compteur de visiteurs
 */
function incrementCounter() {
    const currentCount = parseInt(localStorage.getItem(COUNTER_KEY) || '0');
    const newCount = currentCount + 1;
    localStorage.setItem(COUNTER_KEY, newCount.toString());
    
    // Mettre à jour l'affichage si le compteur existe
    const countElement = document.querySelector('.count-number');
    if (countElement) {
        countElement.textContent = newCount.toLocaleString('fr-FR');
    }
}

// =============================================
// FONCTIONS DISCORD
// =============================================

/**
 * Récupère le statut Discord via l'API Lanyard
 */
function fetchDiscordStatus() {
    fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                updateDiscordStatus(data.data);
            } else {
                showOfflineStatus();
            }
        })
        .catch(error => {
            console.error('❌ Erreur API Discord:', error);
            showOfflineStatus();
        });
}

/**
 * Affiche le statut hors ligne
 */
function showOfflineStatus() {
    const statusIndicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    const activityContainer = document.getElementById('activity-container');
    
    if (statusIndicator) {
        statusIndicator.className = 'status-indicator offline';
    }
    if (statusText) {
        statusText.textContent = 'Hors ligne';
    }
    if (activityContainer) {
        activityContainer.style.display = 'none';
    }
}

/**
 * Met à jour l'affichage avec les données Discord
 * + recrée le compteur après mise à jour du statut
 */
function updateDiscordStatus(presence) {
    // Mettre à jour l'indicateur de statut
    const statusIndicator = document.getElementById('status-indicator');
    if (statusIndicator) {
        statusIndicator.className = 'status-indicator ' + presence.discord_status;
    }
    
    // Mettre à jour le nom d'utilisateur Discord
    const discordUsername = document.getElementById('discord-username');
    if (discordUsername && presence.discord_user) {
        discordUsername.textContent = presence.discord_user.username;
    }
    
    // Gérer le statut personnalisé
    const customStatus = presence.activities ? presence.activities.find(activity => activity.type === 4) : null;
    const statusText = document.getElementById('status-text');
    
    if (statusText) {
        if (customStatus) {
            statusText.innerHTML = '';
            
            // Ajouter l'emoji si présent
            if (customStatus.emoji) {
                if (customStatus.emoji.id) {
                    const emojiImg = document.createElement('img');
                    emojiImg.src = `https://cdn.discordapp.com/emojis/${customStatus.emoji.id}.${customStatus.emoji.animated ? 'gif' : 'png'}`;
                    emojiImg.style.width = '18px';
                    emojiImg.style.height = '18px';
                    emojiImg.style.marginRight = '5px';
                    emojiImg.style.verticalAlign = 'middle';
                    emojiImg.alt = customStatus.emoji.name;
                    statusText.appendChild(emojiImg);
                } else {
                    statusText.appendChild(document.createTextNode(customStatus.emoji.name + ' '));
                }
            }
            
            // Ajouter le texte du statut
            if (customStatus.state) {
                statusText.appendChild(document.createTextNode(customStatus.state));
            }
        } else {
            const statusMap = {
                'online': 'En ligne',
                'idle': 'Inactif',
                'dnd': 'Ne pas déranger',
                'offline': 'Hors ligne'
            };
            statusText.textContent = statusMap[presence.discord_status] || 'Hors ligne';
        }
    }
    
    // Afficher les activités
    const activities = presence.activities ? presence.activities.filter(activity => activity.type !== 4) : [];
    const activityContainer = document.getElementById('activity-container');
    
    if (!activityContainer) return;
    
    if (activities.length > 0) {
        activityContainer.style.display = 'block';
        activityContainer.innerHTML = '';
        
        activities.forEach(activity => {
            if (activity.name === 'Spotify') {
                // Activité Spotify
                const spotifyEl = document.createElement('div');
                spotifyEl.className = 'spotify-status';
                
                let imageUrl = '';
                if (activity.assets && activity.assets.large_image) {
                    imageUrl = activity.assets.large_image.replace('spotify:', 'https://i.scdn.co/image/');
                }
                
                spotifyEl.innerHTML = `
                    <div class="spotify-cover" style="background-image: url('${imageUrl}')"></div>
                    <div class="spotify-info">
                        <div class="spotify-song">${activity.details || 'Titre inconnu'}</div>
                        <div class="spotify-artist">${activity.state || 'Artiste inconnu'}</div>
                    </div>
                `;
                activityContainer.appendChild(spotifyEl);
            } else {
                // Autre activité
                const activityEl = document.createElement('div');
                activityEl.className = 'activity-details';
                
                let timestampText = '';
                if (activity.timestamps && activity.timestamps.start) {
                    const elapsed = Math.floor((Date.now() - activity.timestamps.start) / 1000);
                    const hours = Math.floor(elapsed / 3600);
                    const minutes = Math.floor((elapsed % 3600) / 60);
                    
                    if (hours > 0) {
                        timestampText = `Depuis ${hours}h ${minutes}min`;
                    } else {
                        timestampText = `Depuis ${minutes}min`;
                    }
                }
                
                activityEl.innerHTML = `
                    <div class="activity-icon">
                        <i class="fas fa-gamepad"></i>
                    </div>
                    <div class="activity-text">
                        <div class="activity-name">${activity.name}</div>
                        <div class="activity-state">${activity.details || ''} ${activity.state ? '• ' + activity.state : ''}</div>
                        ${timestampText ? `<div class="activity-timestamp">${timestampText}</div>` : ''}
                    </div>
                `;
                activityContainer.appendChild(activityEl);
            }
        });
    } else {
        activityContainer.style.display = 'none';
    }
    
    // Recréer le compteur après la mise à jour du statut
    // (car l'update peut réécrire le contenu du status-message)
    if (!document.getElementById('visitor-counter')) {
        createVisitorCounter();
    }
}

// =============================================
// FONCTIONS AUDIO
// =============================================

/**
 * Charge une piste de la playlist
 */
function loadTrack(index) {
    if (index < 0 || index >= playlist.length) return;
    
    const track = playlist[index];
    
    const trackTitle = document.getElementById('track-title');
    const trackArtist = document.getElementById('track-artist');
    const trackArt = document.getElementById('track-art');
    
    if (trackTitle) trackTitle.innerText = track.title;
    if (trackArtist) trackArtist.innerText = track.artist;
    if (trackArt) trackArt.src = track.cover;
    
    const ytId = getYoutubeId(track.src);
    if (ytId) {
        isYoutube = true;
        audio.pause();
        if (ytPlayer && ytPlayer.loadVideoById) {
            ytPlayer.loadVideoById(ytId);
            ytPlayer.pauseVideo();
        }
    } else {
        isYoutube = false;
        if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo();
        audio.src = track.src;
        audio.load();
    }
}

/**
 * Joue ou met en pause l'audio
 */
function togglePlay() {
    if (isYoutube && ytPlayer) {
        const state = ytPlayer.getPlayerState();
        if (state === 1) { // Playing
            ytPlayer.pauseVideo();
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
        } else {
            ytPlayer.playVideo();
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        }
        return;
    }

    if (audio.paused) {
        audio.play().then(() => {
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        }).catch(error => {
            console.warn('⚠️ Lecture audio bloquée:', error);
        });
    } else {
        audio.pause();
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
}

/**
 * Piste suivante
 */
function nextTrack() {
    trackIndex = (trackIndex + 1) % playlist.length;
    loadTrack(trackIndex);
    setTimeout(() => {
        if (isYoutube) ytPlayer.playVideo();
        else audio.play();
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    }, 500);
}

/**
 * Piste précédente
 */
function prevTrack() {
    trackIndex = (trackIndex - 1 + playlist.length) % playlist.length;
    loadTrack(trackIndex);
    setTimeout(() => {
        if (isYoutube) ytPlayer.playVideo();
        else audio.play();
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    }, 500);
}

// =============================================
// INITIALISATION
// =============================================

// Charger les paramètres personnalisés avant de charger la piste
loadCustomSettings();

// Charger la première piste
loadTrack(trackIndex);

// =============================================
// SYNCHRONISATION EN TEMPS RÉEL (ADMIN -> INDEX)
// =============================================
window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
        loadCustomSettings();
    }
    if (e.key === COUNTER_KEY) {
        updateVisitorCounterDisplay();
    }
});

// Configuration vidéo
bgVideo.loop = true;
bgVideo.muted = true;
bgVideo.volume = 0;
bgVideo.playsInline = true;

// Tentative de lecture automatique de la vidéo
bgVideo.play().catch(e => console.log('⏸️ Autoplay vidéo prévenu:', e));

// =============================================
// ÉVÉNEMENTS
// =============================================

// --- Bouton Entrer ---
enterBtn.addEventListener('click', () => {
    // Masquer l'écran d'entrée
    enterScreen.classList.add('hidden');
    
    // Afficher le contenu principal
    container.classList.add('visible');
    
    // Incrémenter le compteur de visiteurs
    incrementCounter();
    
    // Initialiser le statut Discord
    fetchDiscordStatus();
    setInterval(fetchDiscordStatus, 15000); // Rafraîchir toutes les 15 secondes
    
    // Démarrer la musique
    if (isYoutube) {
        if (ytPlayer && ytPlayer.playVideo) ytPlayer.playVideo();
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    } else if (audio.src) {
        audio.play().then(() => {
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        }).catch(() => console.log('🔇 Audio bloqué'));
    }
    
    // Garder la vidéo à 0% de volume
    bgVideo.muted = true;
    bgVideo.volume = 0;
});

// --- Contrôle Play/Pause ---
playBtn.addEventListener('click', togglePlay);

// --- Mise à jour de la barre de progression ---
setInterval(() => {
    let current, total;
    if (isYoutube && ytPlayer && ytPlayer.getCurrentTime) {
        current = ytPlayer.getCurrentTime();
        total = ytPlayer.getDuration();
    } else {
        current = audio.currentTime;
        total = audio.duration;
    }

    if (total && !isNaN(total) && total > 0) {
        const progressPercent = (current / total) * 100;
        progressBar.style.width = `${progressPercent}%`;
    }
}, 500);

// --- Clic sur la barre de progression (desktop) ---
progressArea.addEventListener('click', (e) => {
    const width = progressArea.clientWidth;
    const clickX = e.offsetX;
    const duration = isYoutube ? ytPlayer.getDuration() : audio.duration;
    
    if (duration && !isNaN(duration)) {
        const newTime = (clickX / width) * duration;
        if (isYoutube) ytPlayer.seekTo(newTime);
        else audio.currentTime = newTime;
    }
});

// --- Toucher sur la barre de progression (mobile) ---
progressArea.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const width = progressArea.clientWidth;
    const rect = progressArea.getBoundingClientRect();
    const clickX = touch.clientX - rect.left;
    const duration = audio.duration;
    
    if (duration && !isNaN(duration)) {
        audio.currentTime = (clickX / width) * duration;
    }
}, { passive: false });

// --- Piste suivante ---
document.getElementById('next-btn').addEventListener('click', nextTrack);

// --- Piste précédente ---
document.getElementById('prev-btn').addEventListener('click', prevTrack);

// --- Fin de piste (passage automatique à la suivante) ---
audio.addEventListener('ended', () => {
    nextTrack();
});

// --- Erreur audio ---
audio.addEventListener('error', (e) => {
    console.error('❌ Erreur de chargement audio:', e);
    const trackTitle = document.getElementById('track-title');
    if (trackTitle) {
        trackTitle.innerText = 'Erreur de chargement';
    }
});

// --- Gestion de la visibilité de la page ---
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        audio.pause();
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
});

// --- Empêcher le zoom sur mobile ---
document.addEventListener('touchmove', (e) => {
    if (e.scale !== 1) {
        e.preventDefault();
    }
}, { passive: false });

// --- Empêcher le zoom avec Ctrl+molette ---
document.addEventListener('wheel', (e) => {
    if (e.ctrlKey) {
        e.preventDefault();
    }
}, { passive: false });

// --- Effets tactiles sur les boutons sociaux ---
document.querySelectorAll('.social-item').forEach(item => {
    let touchTimer;
    
    item.addEventListener('touchstart', function() {
        touchTimer = setTimeout(() => {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 8px 20px rgba(255, 255, 255, 0.15)';
        }, 50);
    });
    
    item.addEventListener('touchend', function() {
        clearTimeout(touchTimer);
        setTimeout(() => {
            this.style.transform = '';
            this.style.boxShadow = '';
        }, 200);
    });
    
    item.addEventListener('touchcancel', function() {
        clearTimeout(touchTimer);
        this.style.transform = '';
        this.style.boxShadow = '';
    });
});

// --- Support du clavier pour les contrôles audio ---
document.addEventListener('keydown', (e) => {
    // Ne fonctionne que si le conteneur est visible
    if (!container.classList.contains('visible')) return;
    
    switch(e.code) {
        case 'Space':
            e.preventDefault();
            togglePlay();
            break;
        case 'ArrowRight':
            e.preventDefault();
            nextTrack();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            prevTrack();
            break;
    }
});

// =============================================
// LOGS DE DÉMARRAGE
// =============================================
console.log('🚀 BRVZXL - Site chargé');
console.log('📋 Playlist:', playlist.length, 'pistes');
console.log('🎵 Piste actuelle:', playlist[trackIndex].title);
console.log('💾 Stockage local:', localStorage.getItem(STORAGE_KEY) ? 'Paramètres trouvés' : 'Aucun paramètre personnalisé');
console.log('👥 Compteur visites:', localStorage.getItem(COUNTER_KEY) || '0');