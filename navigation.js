(() => {
  const menu = document.querySelector('.local-menu');
  const container = menu || document.querySelector('.projects .jump');
  if (!container) return;
  const sections = [...container.querySelectorAll('a[href^="#"]')].map(link => ({
    link, target: document.getElementById(link.hash.slice(1))
  }));
  function indicate() {
    const limit = Math.max(menu ? 70 : 125, innerHeight * .21);
    let active = menu ? sections[0] : null;
    for (const section of sections) {
      if (section.target.getBoundingClientRect().top <= limit) active = section;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      // Short final chapters can both fit without a change in scroll position.
      const requested = sections.find(section => section.link.hash === location.hash);
      active = requested && requested.target.getBoundingClientRect().top >= 42 ? requested : sections.at(-1);
    }
    for (const section of sections) {
      if (section===active) {
        if (!section.link.hasAttribute('aria-current')) section.link.setAttribute('aria-current','location');
      } else section.link.removeAttribute('aria-current');
    }
    if (menu) {
      const label=menu.querySelector('.section-name');
      if (label.textContent!==active.link.textContent) label.textContent=active.link.textContent;
    }
  }
  if (menu) {
    document.addEventListener('click',event => {
      if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('keydown',event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('focusin',event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
  }
  addEventListener('scroll',indicate,{passive:true});
  addEventListener('resize',indicate);
  addEventListener('hashchange',indicate);
  addEventListener('pageshow',indicate);
  indicate();
})();
