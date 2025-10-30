import { withPluginApi } from "discourse/lib/plugin-api";

function initializeHotTagsCarousel(api) {
  const siteSettings = api.container.lookup("service:site-settings");
  const router = api.container.lookup("service:router");
  
  // 解析配置的热门标签
  function parseHotTags() {
    const config = siteSettings.hot_tags_config;
    if (!config) return [];
    
    return config.map(item => {
      const [image, name, slug] = item.split('|');
      return { image, name, slug: slug || name.toLowerCase().replace(/\s+/g, '-') };
    });
  }

  // 滚动控制
  function setupScrollControls() {
    const container = document.querySelector('.hot-tags-scroll-container');
    const prevBtn = document.querySelector('.scroll-prev');
    const nextBtn = document.querySelector('.scroll-next');
    
    if (!container || !prevBtn || !nextBtn) return;
    
    const scrollAmount = 200;
    
    prevBtn.addEventListener('click', () => {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    
    nextBtn.addEventListener('click', () => {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
    
    // 隐藏/显示滚动按钮
    function updateScrollButtons() {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      prevBtn.style.display = scrollLeft > 0 ? 'flex' : 'none';
      nextBtn.style.display = scrollLeft < scrollWidth - clientWidth ? 'flex' : 'none';
    }
    
    container.addEventListener('scroll', updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    updateScrollButtons();
  }

  // 标签点击处理
  function setupTagClickHandlers() {
    document.addEventListener('click', (e) => {
      const tagItem = e.target.closest('.hot-tag-item');
      if (!tagItem) return;
      
      const tagSlug = tagItem.dataset.tag;
      if (!tagSlug) return;
      
      e.preventDefault();
      
      // 跳转到标签页面并触发轮播图更新
      router.transitionTo('discovery.latest', {
        queryParams: { tag: tagSlug }
      });
      
      // 触发自定义事件，通知轮播图组件更新
      document.dispatchEvent(new CustomEvent('hot-tag-selected', {
        detail: { tag: tagSlug }
      }));
    });
  }

  api.onPageChange(() => {
    // 确保在页面变化后重新设置
    setTimeout(() => {
      setupScrollControls();
      setupTagClickHandlers();
    }, 100);
  });
}

export default {
  name: "hot-tags-carousel",
  initialize() {
    withPluginApi("1.6.0", initializeHotTagsCarousel);
  }
};