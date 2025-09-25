<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="layout">
    <header>
      <nav class="nav">
        <RouterLink to="/" class="nav-link">Продажи</RouterLink>
        <RouterLink to="/orders" class="nav-link">Заказы</RouterLink>
        <RouterLink to="/stocks" class="nav-link">Склады</RouterLink>
        <RouterLink to="/incomes" class="nav-link">Доходы</RouterLink>
      </nav>
    </header>
    <div class="page-content">
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
header {
  line-height: 1.5;
  padding: 0 30px;
}

.nav-link {
  text-decoration: none;
  color: hsla(160, 100%, 37%, 1);
  padding: 3px;
}

.nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  display: flex;
  font-size: 1.2rem;
  padding: 18px 0 30px;
  overflow-x: auto;
}

nav .nav-link.router-link-exact-active {
  color: var(--color-text);
  background-color: hsla(160, 100%, 90%, 1);
  border-bottom: 2px solid hsla(160, 100%, 37%, 1);
}

.nav-link:hover {
  border-bottom: 2px solid hsla(160, 100%, 37%, 1);
}

.nav .nav-link {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

.layout {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.page-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0 30px;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
  }

  .nav {
    text-align: left;

    padding: 1rem 0;
  }

}
</style>

<style>
.filters-cols {
  display: flex;
  flex-direction: row;
  gap: 12px;
  width: 100%;
}

.filters-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.filters-and-table {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.statistics {
  display: flex;
  justify-content: space-between;
  flex-direction: column;
}

.chart-wrapper {
  padding: 40px 0;
}

@media(width >=1024px) {
  .filters-and-table {
    width: 50%;
  }

  .chart-wrapper {
    width: 50%;
  }

  .statistics {
    flex-direction: row;
  }
}
</style>
