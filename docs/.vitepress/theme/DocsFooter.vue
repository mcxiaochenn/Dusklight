<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'

const { frontmatter } = useData()
const isHome = computed(() => frontmatter.value.layout === 'home')
const currentYear = ref<number>(new Date().getFullYear())

const icpList = [
  { label: '萌ICP备20257721号', url: 'https://icp.gov.moe/?keyword=20257721' },
  { label: '浙ICP备2026011009号', url: 'https://beian.miit.gov.cn/' },
]

onMounted(() => {
  currentYear.value = new Date().getFullYear()
})
</script>

<template>
  <footer class="dusklight-footer" :class="{ 'has-sidebar': !isHome }">
    <div class="dusklight-footer__inner">
      <p class="dusklight-footer__powered">
        当前站点由
        <a href="https://vitepress.dev/" target="_blank" rel="noopener noreferrer">VitePress</a>
        强力驱动 · 基于 MIT 协议开源
      </p>
      <p class="dusklight-footer__copyright">
        Copyright © 2025 - {{ currentYear }}
        <a href="https://github.com/mcxiaochenn" target="_blank" rel="noopener noreferrer">
          辰渊尘 (ChenDusk)
        </a>
      </p>
      <p class="dusklight-footer__icp">
        <template v-for="(item, idx) in icpList" :key="item.label">
          <span v-if="idx > 0" class="dusklight-footer__sep" aria-hidden="true">·</span>
          <a :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
        </template>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.dusklight-footer {
  position: relative;
  z-index: 1;
  border-top: 1px solid var(--vp-c-gutter);
  background-color: var(--vp-c-bg);
  padding: 24px 24px 28px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.75;
}

@media (min-width: 960px) {
  .dusklight-footer.has-sidebar {
    padding-left: calc(var(--vp-sidebar-width) + 24px);
  }
}

.dusklight-footer__inner {
  max-width: 1152px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dusklight-footer p {
  margin: 0;
}

.dusklight-footer a {
  color: var(--vp-c-text-1);
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s ease;
}

.dusklight-footer a:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.dusklight-footer__icp {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px;
  color: var(--vp-c-text-3);
  font-size: 12.5px;
}

.dusklight-footer__icp a {
  color: var(--vp-c-text-2);
  font-weight: 400;
}

.dusklight-footer__sep {
  opacity: 0.55;
}
</style>
