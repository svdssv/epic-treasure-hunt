// 存储管理器 - 处理游戏数据的本地存储 <mcreference link="https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Extensions/Client-side_APIs" index="0">0</mcreference>
class StorageManager {
    constructor() {
        this.storageKey = 'treasureGame_saveData';
        this.settingsKey = 'treasureGame_settings';
        this.backupKey = 'treasureGame_backup';
        this.maxBackups = 3;
        this.initializeStorage();
    }

    // 初始化存储
    initializeStorage() {
        // 检查localStorage是否可用
        if (!this.isStorageAvailable()) {
            console.warn('localStorage不可用，将使用内存存储');
            this.useMemoryStorage = true;
            this.memoryStorage = {};
        }

        // 检查并迁移旧数据
        this.migrateOldData();
    }

    // 检查localStorage是否可用
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    // 保存游戏数据
    saveGameData(gameData) {
        try {
            // 添加时间戳和版本信息
            const saveData = {
                version: '1.0',
                timestamp: new Date().toISOString(),
                data: gameData
            };

            // 创建备份
            this.createBackup();

            // 保存数据
            this.setItem(this.storageKey, JSON.stringify(saveData));
            
            console.log('游戏数据已保存:', saveData);
            return true;
        } catch (error) {
            console.error('保存游戏数据失败:', error);
            this.handleStorageError(error);
            return false;
        }
    }

    // 加载游戏数据
    loadGameData() {
        try {
            const savedData = this.getItem(this.storageKey);
            if (!savedData) {
                console.log('没有找到保存的游戏数据');
                return null;
            }

            const parseData = JSON.parse(savedData);
            
            // 验证数据格式
            if (!this.validateSaveData(parseData)) {
                console.warn('保存数据格式无效');
                return null;
            }

            console.log('游戏数据已加载:', parseData);
            return parseData.data;
        } catch (error) {
            console.error('加载游戏数据失败:', error);
            
            // 尝试从备份恢复
            return this.loadFromBackup();
        }
    }

    // 验证保存数据
    validateSaveData(data) {
        return data && 
               data.version && 
               data.timestamp && 
               data.data &&
               typeof data.data === 'object';
    }

    // 创建备份
    createBackup() {
        try {
            const currentData = this.getItem(this.storageKey);
            if (!currentData) return;

            // 获取现有备份
            const backups = this.getBackups();
            
            // 添加新备份
            backups.unshift({
                timestamp: new Date().toISOString(),
                data: currentData
            });

            // 限制备份数量
            if (backups.length > this.maxBackups) {
                backups.splice(this.maxBackups);
            }

            // 保存备份
            this.setItem(this.backupKey, JSON.stringify(backups));
        } catch (error) {
            console.error('创建备份失败:', error);
        }
    }

    // 获取备份列表
    getBackups() {
        try {
            const backupsData = this.getItem(this.backupKey);
            return backupsData ? JSON.parse(backupsData) : [];
        } catch (error) {
            console.error('获取备份列表失败:', error);
            return [];
        }
    }

    // 从备份恢复
    loadFromBackup() {
        try {
            const backups = this.getBackups();
            if (backups.length === 0) {
                console.log('没有可用的备份');
                return null;
            }

            // 尝试从最新的备份恢复
            for (const backup of backups) {
                try {
                    const parseData = JSON.parse(backup.data);
                    if (this.validateSaveData(parseData)) {
                        console.log('从备份恢复数据:', backup.timestamp);
                        
                        // 恢复到主存储
                        this.setItem(this.storageKey, backup.data);
                        return parseData.data;
                    }
                } catch (e) {
                    console.warn('备份数据损坏:', backup.timestamp);
                }
            }

            console.error('所有备份都无法使用');
            return null;
        } catch (error) {
            console.error('从备份恢复失败:', error);
            return null;
        }
    }

    // 保存设置
    saveSettings(settings) {
        try {
            const settingsData = {
                version: '1.0',
                timestamp: new Date().toISOString(),
                settings: settings
            };

            this.setItem(this.settingsKey, JSON.stringify(settingsData));
            return true;
        } catch (error) {
            console.error('保存设置失败:', error);
            return false;
        }
    }

    // 加载设置
    loadSettings() {
        try {
            const settingsData = this.getItem(this.settingsKey);
            if (!settingsData) return null;

            const parseData = JSON.parse(settingsData);
            return parseData.settings;
        } catch (error) {
            console.error('加载设置失败:', error);
            return null;
        }
    }

    // 清除游戏数据
    clearGameData() {
        try {
            this.removeItem(this.storageKey);
            console.log('游戏数据已清除');
            return true;
        } catch (error) {
            console.error('清除游戏数据失败:', error);
            return false;
        }
    }

    // 清除所有数据
    clearAllData() {
        try {
            this.removeItem(this.storageKey);
            this.removeItem(this.settingsKey);
            this.removeItem(this.backupKey);
            
            if (this.useMemoryStorage) {
                this.memoryStorage = {};
            }
            
            console.log('所有数据已清除');
            return true;
        } catch (error) {
            console.error('清除所有数据失败:', error);
            return false;
        }
    }

    // 导出游戏数据
    exportGameData() {
        try {
            const gameData = this.loadGameData();
            const settings = this.loadSettings();
            
            const exportData = {
                version: '1.0',
                exportTime: new Date().toISOString(),
                gameData: gameData,
                settings: settings
            };

            const dataStr = JSON.stringify(exportData, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            
            // 创建下载链接
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `treasure-game-save-${new Date().toISOString().split('T')[0]}.json`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            console.log('游戏数据已导出');
            return true;
        } catch (error) {
            console.error('导出游戏数据失败:', error);
            return false;
        }
    }

    // 导入游戏数据
    importGameData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const importData = JSON.parse(e.target.result);
                    
                    // 验证导入数据
                    if (!this.validateImportData(importData)) {
                        reject(new Error('导入数据格式无效'));
                        return;
                    }

                    // 创建当前数据的备份
                    this.createBackup();

                    // 导入游戏数据
                    if (importData.gameData) {
                        this.saveGameData(importData.gameData);
                    }

                    // 导入设置
                    if (importData.settings) {
                        this.saveSettings(importData.settings);
                    }

                    console.log('游戏数据已导入');
                    resolve(importData);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };

            reader.readAsText(file);
        });
    }

    // 验证导入数据
    validateImportData(data) {
        return data && 
               data.version && 
               data.exportTime &&
               (data.gameData || data.settings);
    }

    // 获取存储信息
    getStorageInfo() {
        try {
            const info = {
                isAvailable: !this.useMemoryStorage,
                hasGameData: !!this.getItem(this.storageKey),
                hasSettings: !!this.getItem(this.settingsKey),
                backupCount: this.getBackups().length,
                storageUsed: 0,
                storageLimit: 0
            };

            // 计算存储使用情况
            if (!this.useMemoryStorage) {
                let totalSize = 0;
                for (let key in localStorage) {
                    if (localStorage.hasOwnProperty(key)) {
                        totalSize += localStorage[key].length;
                    }
                }
                info.storageUsed = totalSize;
                info.storageLimit = 5 * 1024 * 1024; // 大约5MB
            }

            return info;
        } catch (error) {
            console.error('获取存储信息失败:', error);
            return null;
        }
    }

    // 迁移旧数据
    migrateOldData() {
        try {
            // 检查是否有旧版本的数据需要迁移
            const oldKey = 'treasureGame_oldSave';
            const oldData = this.getItem(oldKey);
            
            if (oldData) {
                console.log('发现旧版本数据，开始迁移...');
                
                // 迁移逻辑
                const migratedData = this.convertOldData(JSON.parse(oldData));
                this.saveGameData(migratedData);
                
                // 删除旧数据
                this.removeItem(oldKey);
                
                console.log('数据迁移完成');
            }
        } catch (error) {
            console.error('数据迁移失败:', error);
        }
    }

    // 转换旧数据格式
    convertOldData(oldData) {
        // 这里实现旧数据格式到新格式的转换
        return {
            gameState: oldData.gameState || {
                unlockedLocations: ['library'],
                completedLocations: [],
                currentStep: 0
            },
            currentLocation: oldData.currentLocation || null,
            currentPage: oldData.currentPage || 'panorama'
        };
    }

    // 处理存储错误
    handleStorageError(error) {
        if (error.name === 'QuotaExceededError') {
            console.warn('存储空间不足，尝试清理旧数据...');
            this.cleanupOldData();
        } else {
            console.error('存储操作失败:', error);
        }
    }

    // 清理旧数据
    cleanupOldData() {
        try {
            // 删除最旧的备份
            const backups = this.getBackups();
            if (backups.length > 1) {
                backups.pop();
                this.setItem(this.backupKey, JSON.stringify(backups));
                console.log('已清理旧备份数据');
            }
        } catch (error) {
            console.error('清理旧数据失败:', error);
        }
    }

    // 存储操作的统一接口
    setItem(key, value) {
        if (this.useMemoryStorage) {
            this.memoryStorage[key] = value;
        } else {
            localStorage.setItem(key, value);
        }
    }

    getItem(key) {
        if (this.useMemoryStorage) {
            return this.memoryStorage[key] || null;
        } else {
            return localStorage.getItem(key);
        }
    }

    removeItem(key) {
        if (this.useMemoryStorage) {
            delete this.memoryStorage[key];
        } else {
            localStorage.removeItem(key);
        }
    }
}

// 初始化存储管理器
document.addEventListener('DOMContentLoaded', () => {
    window.storageManager = new StorageManager();
});