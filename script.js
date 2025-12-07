// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initCopyButtons();
    initFAQ();
    initModals();
    initSmoothScroll();
    initAnimations();
    
    // Setup wallet event callbacks
    window.onAccountChanged = function(address) {
        console.log('Account changed:', address);
        if (window.dexController) {
            window.dexController.updateUIState();
        }
    };
    
    window.onWalletDisconnected = function() {
        console.log('Wallet disconnected');
        if (window.dexController) {
            window.dexController.updateUIState();
        }
    };
});

// 导航栏功能
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // 点击菜单项后关闭移动端菜单
        const navLinks = navMenu.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 768) {
                    navMenu.classList.remove('active');
                    navToggle.classList.remove('active');
                }
            });
        });

        // 点击外部关闭菜单
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 768) {
                if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
                    navMenu.classList.remove('active');
                    navToggle.classList.remove('active');
                }
            }
        });
    }
}

// 复制地址功能
function initCopyButtons() {
    const copyButtons = document.querySelectorAll('.copy-btn');
    
    copyButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const address = this.getAttribute('data-address');
            const copyText = this.querySelector('.copy-text');
            const copiedText = this.querySelector('.copied-text');
            
            if (!address) return;
            
            try {
                // 使用现代 Clipboard API
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(address);
                } else {
                    // 降级方案：使用传统方法
                    const textArea = document.createElement('textarea');
                    textArea.value = address;
                    textArea.style.position = 'fixed';
                    textArea.style.opacity = '0';
                    document.body.appendChild(textArea);
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                }
                
                // 显示成功反馈
                if (copyText) copyText.style.display = 'none';
                if (copiedText) copiedText.style.display = 'inline';
                this.classList.add('copied');
                
                // 2秒后恢复
                setTimeout(() => {
                    if (copyText) copyText.style.display = 'inline';
                    if (copiedText) copiedText.style.display = 'none';
                    this.classList.remove('copied');
                }, 2000);
                
                // 触觉反馈（如果支持）
                if (navigator.vibrate) {
                    navigator.vibrate(50);
                }
            } catch (err) {
                console.error('复制失败:', err);
                alert('复制失败，请手动复制地址');
            }
        });
    });
}

// FAQ 展开/收起功能
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', function() {
                // 关闭其他打开的FAQ项
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.classList.contains('active')) {
                        otherItem.classList.remove('active');
                    }
                });
                
                // 切换当前项
                item.classList.toggle('active');
            });
        }
    });
}

// 模态框功能
function initModals() {
    const buyDebitBtn = document.getElementById('buyDebitBtn');
    const buyCryptoBtn = document.getElementById('buyCryptoBtn');
    const openDexBtn = document.getElementById('openDexBtn');
    const buyModal = document.getElementById('buyModal');
    const modalClose = document.querySelector('.modal-close');
    
    // 打开模态框
    function openModal() {
        if (buyModal) {
            buyModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
            // 添加动画效果
            setTimeout(() => {
                buyModal.style.opacity = '1';
            }, 10);
        }
    }
    
    // 关闭模态框
    function closeModal() {
        if (buyModal) {
            buyModal.style.opacity = '0';
            setTimeout(() => {
                buyModal.style.display = 'none';
                document.body.style.overflow = '';
            }, 300);
        }
    }
    
    if (buyDebitBtn) {
        buyDebitBtn.addEventListener('click', openModal);
    }
    
    if (buyCryptoBtn) {
        buyCryptoBtn.addEventListener('click', openModal);
    }

    // Open DEX modal
    if (openDexBtn) {
        openDexBtn.addEventListener('click', function() {
            if (window.dexController) {
                window.dexController.open();
            }
        });
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // 点击模态框外部关闭
    if (buyModal) {
        buyModal.addEventListener('click', function(e) {
            if (e.target === buyModal) {
                closeModal();
            }
        });
    }
    
    // ESC键关闭模态框
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && buyModal && buyModal.style.display === 'block') {
            closeModal();
        }
    });
}

// 平滑滚动
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // 忽略空链接和模态框链接
            if (href === '#' || href === '#home') {
                e.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
                return;
            }
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                const offsetTop = target.offsetTop - 100; // 考虑固定导航栏的高度
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// 动画效果
function initAnimations() {
    // 滚动时显示元素动画
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // 为需要动画的元素添加观察
    const animatedElements = document.querySelectorAll(
        '.contract-card, .fight-card, .fact-item, .step-card, .faq-item'
    );
    
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(el);
    });
    
    // 数字计数动画（如果需要）
    function animateValue(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = Math.floor(progress * (end - start) + start);
            element.textContent = current.toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
}

// 窗口大小改变时调整
window.addEventListener('resize', function() {
    const navMenu = document.getElementById('navMenu');
    const navToggle = document.getElementById('navToggle');
    
    if (window.innerWidth > 768) {
        if (navMenu) navMenu.classList.remove('active');
        if (navToggle) navToggle.classList.remove('active');
    }
});

// 添加滚动时的导航栏阴影效果
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    }
});

// 页面加载动画
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s';
        document.body.style.opacity = '1';
    }, 100);
});

// 控制台欢迎信息
console.log('%c🚀 GetTrumpMemes Website', 'color: #DC143C; font-size: 20px; font-weight: bold;');
console.log('%cWebsite loaded successfully!', 'color: #666; font-size: 12px;');

