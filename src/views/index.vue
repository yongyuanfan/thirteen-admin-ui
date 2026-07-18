<template>
  <div class="app-container home">
    <el-row :gutter="20">
      <el-col :sm="24" :lg="14">
        <h2>ThirteenAdmin</h2>
        <p class="lead">thirteen — 后台管理系统前端，配套 thirteen-admin 后端服务。</p>
        <p>
          <b>当前版本:</b> <span>v{{ version }}</span>
        </p>
      </el-col>
      <el-col :sm="24" :lg="10">
        <h2>技术栈</h2>
        <el-row>
          <el-col :span="12">
            <h4>后端</h4>
            <ul>
              <li>Go</li>
              <li>Gin</li>
              <li>GORM</li>
              <li>Redis</li>
              <li>JWT</li>
            </ul>
          </el-col>
          <el-col :span="12">
            <h4>前端</h4>
            <ul>
              <li>Vue 3</li>
              <li>TypeScript</li>
              <li>Element Plus</li>
              <li>Vite</li>
              <li>Pinia</li>
            </ul>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts" name="Index">
const version = ref<string>('1.0.0')
</script>

<style scoped lang="scss">
.home {
  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 500;
  }

  .lead {
    margin: 12px 0 20px;
    font-size: 15px;
    color: var(--el-text-color-regular);
    line-height: 1.7;
  }

  ul {
    padding: 0;
    list-style: none;

    li {
      line-height: 30px;
      list-style: none;
    }
  }

  h4 {
    margin-bottom: 8px;
  }
}
</style>
