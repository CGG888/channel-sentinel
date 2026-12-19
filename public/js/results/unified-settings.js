(function() {
    const ns = (window.IptvCore = window.IptvCore || {});
    const settings = (ns.settings = ns.settings || {});

    const TAB_MAP = {
        'app': 'tab-app',
        'fcc': 'tab-fcc',
        'group': 'tab-group',
        'logo': 'tab-logo',
        'proxy': 'tab-proxy',
        'epg': 'tab-epg',
        'webdav': 'tab-webdav'
    };

    let currentModal = null;
    let currentTab = null;

    function openUnifiedModal(action) {
        action = action || 'app';
        const targetTab = TAB_MAP[action] || 'tab-app';

        // 获取或创建modal
        let modalEl = document.getElementById('unifiedSettingsModal');
        if (!modalEl) return;

        // 重置所有tab的loaded和rendered状态（重新打开时刷新内容）
        document.querySelectorAll('#settingsTabContent .tab-pane').forEach(pane => {
            pane.dataset.loaded = 'false';
            pane.dataset.rendered = 'false';
        });

        // 重置currentTab，确保switchTab会重新渲染
        currentTab = null;

        // 显示modal
        currentModal = new bootstrap.Modal(modalEl);
        currentModal.show();

        // 切换到目标tab（switchTab会调用renderTabContent）
        switchTab(targetTab);
    }

    // 页面加载后，为settings modal的tab按钮绑定点击事件
    function bindSettingsTabEvents() {
        document.querySelectorAll('#settingsTabNav .nav-link').forEach(function(btn) {
            if (btn._settingsTabBound) return;
            btn._settingsTabBound = true;
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const tabId = this.id.replace('-btn', '');
                switchTab(tabId);
            });
        });
    }

    // 定期检查并绑定（因为modal是动态出现的）
    setInterval(bindSettingsTabEvents, 500);

    const TAB_ID_TO_ACTION = {
        'tab-app': 'app',
        'tab-fcc': 'fcc',
        'tab-group': 'group',
        'tab-logo': 'logo',
        'tab-proxy': 'proxy',
        'tab-epg': 'epg',
        'tab-webdav': 'webdav'
    };

    function switchTab(tabId) {
        if (currentTab === tabId) return;
        currentTab = tabId;

        // 移除其他tab的active状态和show active
        document.querySelectorAll('#settingsTabNav .nav-link').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('#settingsTabContent .tab-pane').forEach(pane => {
            pane.classList.remove('show', 'active');
        });

        // 激活当前tab
        const triggerBtn = document.getElementById(tabId + '-btn');
        if (triggerBtn) {
            triggerBtn.classList.add('active');
        }
        const targetPane = document.getElementById(tabId);
        if (targetPane) {
            targetPane.classList.add('show', 'active');
        }

        // 渲染对应tab的内容
        const action = TAB_ID_TO_ACTION[tabId];
        console.log('[unified-settings] switchTab:', tabId, 'action:', action);
        if (action) {
            renderTabContent(action, tabId);
        }
    }

    function renderTabContent(action, tabId) {
        const container = document.getElementById(tabId);
        if (!container) {
            console.error('[unified-settings] Container not found:', tabId);
            return;
        }

        console.log('[unified-settings] renderTabContent:', action, 'container:', container);

        // 如果已经有内容，不重复渲染
        if (container.dataset.loaded === 'true') {
            console.log('[unified-settings] Already loaded, skipping:', tabId);
            return;
        }
        container.dataset.loaded = 'true';

        switch(action) {
            case 'app':
                if (window.IptvCore && window.IptvCore.settings && window.IptvCore.settings.app) {
                    window.IptvCore.settings.app.renderInContainer(container);
                }
                break;
            case 'fcc':
                if (window.IptvCore && window.IptvCore.settings && window.IptvCore.settings.fcc) {
                    window.IptvCore.settings.fcc.renderInContainer(container);
                }
                break;
            case 'group':
                if (window.IptvCore && window.IptvCore.settings && window.IptvCore.settings.group) {
                    window.IptvCore.settings.group.renderInContainer(container);
                }
                break;
            case 'logo':
                if (window.IptvCore && window.IptvCore.settings && window.IptvCore.settings.logo) {
                    window.IptvCore.settings.logo.renderInContainer(container);
                }
                break;
            case 'proxy':
                if (window.IptvCore && window.IptvCore.settings && window.IptvCore.settings.proxy) {
                    window.IptvCore.settings.proxy.renderInContainer(container);
                }
                break;
            case 'epg':
                if (window.IptvCore && window.IptvCore.settings && window.IptvCore.settings.epg) {
                    window.IptvCore.settings.epg.renderInContainer(container);
                }
                break;
            case 'webdav':
                if (window.IptvCore && window.IptvCore.results && window.IptvCore.results.webdav) {
                    window.IptvCore.results.webdav.renderInContainer(container);
                }
                break;
        }
    }

    settings.openUnifiedModal = openUnifiedModal;
    settings.currentTab = function() { return currentTab; };
})();