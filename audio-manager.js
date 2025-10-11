// 音频管理器 - 处理背景音乐和音效 <mcreference link="https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Extensions/Client-side_APIs" index="0">0</mcreference>
class AudioManager {
    constructor() {
        this.currentAudio = null;
        this.volume = 0.5;
        this.isMuted = false;
        this.audioEnabled = false; // 默认禁用音频，避免错误
        this.audioElements = {};
        this.initializeAudio();
        this.bindEvents();
        this.loadAudioSettings();
    }

    // 初始化音频元素
    initializeAudio() {
        // 获取所有音频元素
        this.audioElements = {
            panorama: document.getElementById('panoramaMusic'),
            library: document.getElementById('libraryMusic'),
            forest: document.getElementById('forestMusic'),
            temple: document.getElementById('templeMusic'),
            treasure: document.getElementById('treasureMusic')
        };

        // 设置音频属性
        Object.values(this.audioElements).forEach(audio => {
            if (audio) {
                audio.volume = this.volume;
                audio.loop = true;
                
                // 添加事件监听器
                audio.addEventListener('loadstart', () => {
                    console.log('开始加载音频:', audio.id);
                });
                
                audio.addEventListener('canplaythrough', () => {
                    console.log('音频可以播放:', audio.id);
                });
                
                audio.addEventListener('error', (e) => {
                    console.warn('音频加载失败:', audio.id, e);
                    this.handleAudioError(audio);
                });
            }
        });

        // 获取控制元素
        this.elements = {
            audioToggleBtn: document.getElementById('audioToggleBtn'),
            muteBtn: document.getElementById('muteBtn'),
            volumeSlider: document.getElementById('volumeSlider')
        };
    }

    // 绑定事件
    bindEvents() {
        // 音频启用开关
        if (this.elements.audioToggleBtn) {
            this.elements.audioToggleBtn.addEventListener('click', () => {
                this.toggleAudio();
            });
        }

        // 静音按钮
        if (this.elements.muteBtn) {
            this.elements.muteBtn.addEventListener('click', () => {
                this.toggleMute();
            });
        }

        // 音量滑块
        if (this.elements.volumeSlider) {
            this.elements.volumeSlider.addEventListener('input', (e) => {
                this.setVolume(e.target.value / 100);
            });
            
            // 设置初始值
            this.elements.volumeSlider.value = this.volume * 100;
        }

        // 页面可见性变化时暂停/恢复音频
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseCurrentAudio();
            } else {
                this.resumeCurrentAudio();
            }
        });
        
        this.updateAudioToggleButton();
    }

    // 播放指定地点的音乐
    async playLocationMusic(location) {
        // 如果音频被禁用，直接返回
        if (!this.audioEnabled) {
            console.log('音频已禁用，跳过播放:', location);
            return;
        }
        
        try {
            // 停止当前音频
            this.stopCurrentAudio();

            // 获取目标音频
            const targetAudio = this.audioElements[location];
            if (!targetAudio) {
                console.warn('未找到音频元素:', location);
                return; // 不显示错误通知，避免干扰用户
            }

            // 检查音频是否可以播放
            if (targetAudio.readyState < 2) {
                console.log('等待音频加载完成:', location);
                await this.waitForAudioReady(targetAudio);
            }

            // 设置音量
            targetAudio.volume = this.isMuted ? 0 : this.volume;
            
            // 播放音频
            const playPromise = targetAudio.play();
            if (playPromise !== undefined) {
                await playPromise;
                this.currentAudio = targetAudio;
                console.log('开始播放音频:', location);
            }
        } catch (error) {
            console.error('播放音频失败:', location, error);
            this.handlePlayError(error, location);
        }
    }

    // 等待音频准备就绪
    waitForAudioReady(audio) {
        return new Promise((resolve, reject) => {
            if (audio.readyState >= 2) {
                resolve();
                return;
            }

            const timeout = setTimeout(() => {
                reject(new Error('音频加载超时'));
            }, 5000);

            const onCanPlay = () => {
                clearTimeout(timeout);
                audio.removeEventListener('canplaythrough', onCanPlay);
                audio.removeEventListener('error', onError);
                resolve();
            };

            const onError = (e) => {
                clearTimeout(timeout);
                audio.removeEventListener('canplaythrough', onCanPlay);
                audio.removeEventListener('error', onError);
                reject(e);
            };

            audio.addEventListener('canplaythrough', onCanPlay);
            audio.addEventListener('error', onError);
        });
    }

    // 停止当前音频
    stopCurrentAudio() {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            this.currentAudio = null;
        }
    }

    // 暂停当前音频
    pauseCurrentAudio() {
        if (this.currentAudio && !this.currentAudio.paused) {
            this.currentAudio.pause();
        }
    }

    // 恢复当前音频
    resumeCurrentAudio() {
        if (this.currentAudio && this.currentAudio.paused) {
            this.currentAudio.play().catch(error => {
                console.error('恢复音频播放失败:', error);
            });
        }
    }

    // 设置音量
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        
        // 更新所有音频元素的音量
        Object.values(this.audioElements).forEach(audio => {
            if (audio) {
                audio.volume = this.isMuted ? 0 : this.volume;
            }
        });

        // 更新滑块
        if (this.elements.volumeSlider) {
            this.elements.volumeSlider.value = this.volume * 100;
        }

        // 保存设置
        this.saveAudioSettings();
    }

    // 切换静音
    toggleMute() {
        this.isMuted = !this.isMuted;
        
        // 更新所有音频元素的音量
        Object.values(this.audioElements).forEach(audio => {
            if (audio) {
                audio.volume = this.isMuted ? 0 : this.volume;
            }
        });

        // 更新按钮图标
        if (this.elements.muteBtn) {
            this.elements.muteBtn.textContent = this.isMuted ? '🔇' : '🔊';
        }

        // 保存设置
        this.saveAudioSettings();
    }

    // 切换音频启用状态
    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;
        
        if (!this.audioEnabled) {
            // 如果禁用音频，停止当前播放
            this.stopCurrentAudio();
        }
        
        // 更新按钮状态
        this.updateAudioToggleButton();
        
        // 保存设置
        this.saveAudioSettings();
        
        // 显示状态提示
        const status = this.audioEnabled ? '已启用' : '已禁用';
        console.log(`音频${status}`);
    }

    // 更新音频开关按钮
    updateAudioToggleButton() {
        if (this.elements.audioToggleBtn) {
            this.elements.audioToggleBtn.textContent = this.audioEnabled ? '🎵' : '🔇';
            this.elements.audioToggleBtn.title = this.audioEnabled ? '禁用音频' : '启用音频';
        }
    }

    // 处理音频错误
    handleAudioError(audio) {
        console.warn('音频文件不存在或无法加载:', audio.id);
        
        // 创建静默音频作为替代
        this.createSilentAudio(audio);
    }

    // 显示音频通知
    showAudioNotification(message) {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = 'audio-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 193, 7, 0.9);
            color: #333;
            padding: 10px 15px;
            border-radius: 5px;
            font-size: 14px;
            z-index: 10000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease-out;
        `;
        
        // 添加到页面
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-in';
                setTimeout(() => {
                    if (notification.parentNode) {
                        document.body.removeChild(notification);
                    }
                }, 300);
            }
        }, 3000);
    }

    // 创建静默音频
    createSilentAudio(originalAudio) {
        // 创建一个短暂的静默音频数据
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.1, audioContext.sampleRate);
        
        // 创建静默音频源
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        
        // 替换原始音频的播放方法
        originalAudio.play = () => {
            source.connect(audioContext.destination);
            source.start();
            return Promise.resolve();
        };
        
        originalAudio.pause = () => {
            source.stop();
        };
    }

    // 处理播放错误
    handlePlayError(error, location) {
        if (error.name === 'NotAllowedError') {
            console.log('音频播放被阻止，需要用户交互');
            this.showAudioPermissionPrompt();
        } else if (error.name === 'NotSupportedError') {
            console.warn('音频格式不支持:', location);
        } else {
            console.error('音频播放错误:', error);
        }
    }

    // 显示音频权限提示
    showAudioPermissionPrompt() {
        const prompt = document.createElement('div');
        prompt.className = 'audio-permission-prompt';
        prompt.innerHTML = `
            <div class="prompt-content">
                <h3>🎵 启用背景音乐</h3>
                <p>点击下方按钮启用背景音乐，获得更好的游戏体验！</p>
                <button id="enableAudioBtn" class="enable-audio-btn">启用音乐</button>
                <button id="skipAudioBtn" class="skip-audio-btn">跳过</button>
            </div>
        `;
        
        document.body.appendChild(prompt);
        
        // 绑定事件
        document.getElementById('enableAudioBtn').addEventListener('click', () => {
            this.enableAudio();
            document.body.removeChild(prompt);
        });
        
        document.getElementById('skipAudioBtn').addEventListener('click', () => {
            document.body.removeChild(prompt);
        });
    }

    // 启用音频
    async enableAudio() {
        try {
            // 尝试播放一个短暂的静默音频来获取权限
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            gainNode.gain.value = 0;
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
            
            console.log('音频权限已获取');
        } catch (error) {
            console.error('获取音频权限失败:', error);
        }
    }

    // 保存音频设置
    saveAudioSettings() {
        const settings = {
            volume: this.volume,
            isMuted: this.isMuted,
            audioEnabled: this.audioEnabled
        };
        
        try {
            localStorage.setItem('treasureGame_audioSettings', JSON.stringify(settings));
        } catch (error) {
            console.error('保存音频设置失败:', error);
        }
    }

    // 加载音频设置
    loadAudioSettings() {
        try {
            const saved = localStorage.getItem('treasureGame_audioSettings');
            if (saved) {
                const settings = JSON.parse(saved);
                this.volume = settings.volume || 0.5;
                this.isMuted = settings.isMuted || false;
                this.audioEnabled = settings.audioEnabled !== undefined ? settings.audioEnabled : false;
                
                // 更新UI
                if (this.elements.volumeSlider) {
                    this.elements.volumeSlider.value = this.volume * 100;
                }
                
                if (this.elements.muteBtn) {
                    this.elements.muteBtn.textContent = this.isMuted ? '🔇' : '🔊';
                }
                
                this.updateAudioToggleButton();
            }
        } catch (error) {
            console.error('加载音频设置失败:', error);
        }
    }

    // 预加载音频
    preloadAudio() {
        Object.values(this.audioElements).forEach(audio => {
            if (audio) {
                audio.load();
            }
        });
    }

    // 获取当前播放状态
    getPlaybackState() {
        return {
            currentAudio: this.currentAudio ? this.currentAudio.id : null,
            volume: this.volume,
            isMuted: this.isMuted,
            isPlaying: this.currentAudio && !this.currentAudio.paused
        };
    }
}

// 初始化音频管理器
document.addEventListener('DOMContentLoaded', () => {
    window.audioManager = new AudioManager();
    
    // 预加载音频（可选）
    setTimeout(() => {
        window.audioManager.preloadAudio();
    }, 1000);
});