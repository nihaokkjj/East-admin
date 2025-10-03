import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/Login.vue'
import Layout from '@/views/Layout.vue'
import ArticleList from '@/views/forum/ArticleList.vue'
import BoardList from '@/views/forum/BoardList.vue'
import UserList from '@/views/user/UserList.vue'
import SysSetting from '@/views/settings/SysSetting.vue'
import CommentList from '@/views/forum/CommentList.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      component: Login,
    },
    {
      path: '/',
      component: Layout,
      redirect: '/forum/article',
      children: [
        {
          path: "/forum",
          name: '内容管理',
          children: [
            {
              path: 'article',
              component: ArticleList,
            },
            {
              path: 'comment',
              component: CommentList,
            },
            {
              path: 'board',
              component: BoardList,
            },
          ] 
        }, 
        {
          path: '/user',
          children: [
            {
              path: 'list',
              component: UserList,
            }
          ]
        },
        {
          path: '/setting',
          children: [
            {
              path: 'sys',
              component: SysSetting,
            }
          ]
        }
      ]
    },
  ],
})

export default router
