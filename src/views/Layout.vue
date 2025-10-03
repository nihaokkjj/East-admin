<script setup>
import { ref, getCurrentInstance, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';


const {proxy} = getCurrentInstance()
const router = useRouter()
const route = useRoute()

const asideWidth = ref(250)

const menuList = [
  {
    menuName: "内容管理",
    icon: 'icon-article',
    path: '/forum',
    children: [
      {
        menuName: "帖子管理",
        path: "/forum/article",
      },
      {
        menuName: "评论管理",
        path: "/forum/comment",
      },
      {
        menuName: "板块管理",
        path: "/forum/board",
      },
    ]
  },
  {
    menuName: "用户管理",
    icon: 'icon-user',
    path: '/user',
    children: [
      {
        menuName: "用户列表",
        path: "/user/list",
      },
    ]
  },
  {
    menuName: "设置",
    icon: 'icon-settings',
    path: '/settings',
    children: [
      {
        menuName: "系统设置",
        path: "/setting/sys",
      },
    ]
  },
]
//默认打开的菜单
const defaultOpeneds = ref([])
//控制收取展示
const menuCollapse = ref(false)

//默认选中
const defaultActive = ref()

const menuMap = {} //减少重复循环, 做一个取表值
const init = () => {
  menuList.forEach( item => {
    defaultOpeneds.value.push(item.path)
    item.children.forEach(subItem => {
      menuMap[subItem.path] = subItem
    })
  })
}

  init()

//面包屑
const menuBreadCrumbList = ref([])

const opMenu = () => {
  menuCollapse.value = !menuCollapse.value
  if (menuCollapse.value) {
    asideWidth.value = 63
  } else {
    asideWidth.value = 250
  }
}

//tab操作
const tabList = ref([])

const tabClick = (e) => {
  router.push(e)
}
const editTab = (targetKey, action) => {
  if (action !== 'remove') {
    return
  }
  let currentPath = defaultActive.value
  let tabs = tabList.value

  //如果移除的tab是当前选中的atb
  if (targetKey === defaultActive.value) {
    tabs.forEach((tabClick, index) => {
      if (tabClick.path === targetKey) {
        let nextTab =  tabs[index - 1] || tabs[index + 1]
        if (nextTab) {
          currentPath = nextTab.path
        }
      }
    })
  }
  tabList.value = tabs.filter(tab => {
    return tab.path !== targetKey
  })

  if (currentPath !== defaultActive.value) {
    defaultActive.value = currentPath
    router.push(currentPath)
  }
}

watch(
  () => route.path,
  (newValue, oldValue) => {
    defaultActive.value = newValue
    menuBreadCrumbList.value = route.matched
    
    //防止重复的路由加入到队列中
    let isExist = tabList.value.find(item =>
      item.path === newValue
    )
    if (!isExist && menuMap[newValue]) {
      tabList.value.push(menuMap[newValue])
    }
  },
  { immediate: true}
)
</script>

<template>
<div class="layout-body">
  <el-container>
    <div class="placeholder-box"></div>
    <el-aside class="aside" :style="{width: asideWidth + 'px'}">
      <div class="logo">
        <span v-if="!menuCollapse">Easybbs管理后台</span>
      </div>
      <div class="menu-panel">
        <el-menu
          :default-openeds="defaultOpeneds"
          :collapse-transition="false"
          :collapse="menuCollapse"
          class="el-menu-vertical-demo"
          background-color="#3d3c4a"
          text-color="#fff"
          active-text-color="#fff"
          router
          :defaultActive="defaultActive"
        >
          <template v-for="item in menuList">
            <el-sub-menu
             :index="item.path"
              v-if="item.children">
              <template #title>
                <i :class="['iconfont', item.icon]"></i>
                <span class="menu-name">{{ item.menuName }}</span>
              </template>
              <el-menu-item
               v-for="subItem in item.children"
               :index="subItem.path"
               >
               <span class="menu-name">{{ subItem.menuName }}</span>
              </el-menu-item>
            </el-sub-menu>
            <el-menu-item v-else :index="item.path">
              <i :class="['iconfont', item.icon]"></i>
              <span class="menu-name">{{ item.menuName }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </div>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div
         :class="[
          'op-menu',
          'iconfont',
          menuCollapse ? 'icon-expand' : 'icon-collapse' 
          ]"
          @click="opMenu"
          ></div>
          <div class="menu-bread">
            <el-breadcrumb separator="/">
              <template v-for="item in menuBreadCrumbList">
                <el-breadcrumb-item v-if="item.name">
                  {{ item.name }}
                </el-breadcrumb-item>
              </template>
            </el-breadcrumb>
          </div>
      </el-header>
      <el-main class="main-content">
        <div class="tag-content">
          <el-tabs
            type="border-card"
            v-model="defaultActive"
            @tab-change="tabClick"
            @edit="editTab"
            >
            <el-tab-pane
              v-for="item in tabList"
             :name="item.path"
             :label="item.menuName"
             :closable="tabList.length > 1"
             >
            </el-tab-pane>
          </el-tabs>
        </div>
        <div class="content-body">
          <router-view></router-view>
        </div>
      </el-main>
    </el-container>
  </el-container>
</div>
</template>

<style scoped>

.el-popper {
  border: none !important;
  .el-menu-item.is-active {
    background: var(--el-color-primary);
  }
  .el-menu-item:hover {
    color: #d8d8ee;
  }
  .el-menu--popup {
    padding: 0px;
  }
}

.layout-body {
  .aside {
    background: #3d3c4a;
    position: relative;
    min-height: calc(100vh - 5px);
    .logo {
      display: flex;
      height: 50px;
      color: #fff;
      background: #191828;
      align-items: center;
      font-size: 18px;
      padding-left: 5px;
      overflow: hidden;
    }
    .menu-panel {
      position: fixed;
      width: 251px;
      height: calc(100vh - 50px);
      .el-menu-vertical-demo {
        .menu-name {
          padding-left: 10px;
        }
        /* 去除边框 */
        .el-menu {
          border-right: none;
        }
        /* 每个菜单的颜色 */
        .el-menu-item {
          background: #353544;
        }
        /* 选中的颜色 */
        .el-menu-item.is-active {
          color: #fff;
          background: var(--el-color-primary);
        }
        /* 鼠标移上去的颜色 */
        .el-menu-item:hover {
          color: #d8d8ee;
        }
      }
    }
  }
}

.header {
  background: #fff;
  border-bottom: 1px solid #ddd;
  height: 50px;
  line-height: 50px;
  padding: 0px 10px !important;
  display: flex;
  align-items: center;
  .op-menu {
    font-size: 20px;
    cursor: pointer;
    color: #3a3a40;
  }
  .menu-bread {
    margin-left: 10px;
  }
}

.main-content {
  padding: 0px;
  .tag-content {
    .el-tabs--border-card {
      border: none;
    }
    .el-tabs__content {
      /* display: none; */
      padding: 5px;
    }
  }
  .content-body {
    overflow: hidden;
    padding: 10px 10px 5px 10px;
  }
}

:deep(.el-tabs--border-card > .el-tabs__content) {
  display: none;
    padding: 5px;
}
</style>