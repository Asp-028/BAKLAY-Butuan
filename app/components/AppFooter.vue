<template>
  <footer class="site-footer">
    <div class="footer-main">
      <NuxtLink to="/" class="brand footer-brand"><span class="brand-mark">B</span><span class="brand-name">baklay<span>butuan</span></span></NuxtLink>
      <p>Find your way to the places, stories, and experiences that make Butuan worth discovering.</p>
      <nav aria-label="Footer navigation"><NuxtLink to="/explore">Explore places</NuxtLink><NuxtLink to="/community">Community</NuxtLink><NuxtLink to="/login">Your account</NuxtLink></nav>
    </div>
    <div class="footer-bottom"><span>© {{ new Date().getFullYear() }} Baklay Butuan</span><span>Made to discover Butuan City.</span></div>
  </footer>
</template>
