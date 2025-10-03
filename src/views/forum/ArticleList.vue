<script setup>
import { ref, onMounted } from 'vue';
import { getCurrentInstance } from 'vue';
import ArticleBoard from './ArticleBoard.vue';
import ArticleAttachment from './ArticleAttachment.vue';
import ArticleComment from './ArticleComment.vue';


const {proxy} = getCurrentInstance()

const tableRef = ref()

const api = {
  loadDataList: '/forum/loadArticle',
  loadBoard: '/board/loadBoard',
  delArticle: "/forum/delArticle",
  topArticle: "/forum/topArticle",
  auditArticle: "/forum/auditArticle",
}

//搜索
const searchFormData = ref({})
//附件
const ArticleAttachmentRef = ref()

//板块信息
const boardProps = {
  multiple: false,
  checkStrictly: true,
  value: 'boardId',
  label: 'boardName',
}
const boardList = ref([])
const loadBoardList = async () => {
  let result = await proxy.Request({
    url: api.loadBoard,
  })
  if (!result) {
    return
  }
  boardList.value = result.data
}
loadBoardList()

//修改板块
const articleBoardRef = ref()
const updateBoard = (data) => {
  articleBoardRef.value.updateBoard(data)
}

//批量删除
const delBatch = () => {
  proxy.Confirm('你是否要批量删除所选帖子?', async () => {
    let result = await proxy.Request({
      url: api.delArticle,
      params: {
        articleIds: selectBatchList.value.join(",")
      }
    })
    if (!result) {
      return
    }
    tableRef.value.clearSelection()
    loadDataList()
  })
}
//批量操作
const auditBatch = () => {
  proxy.Confirm('你是否要审核所选帖子?', async () => {
    let result = await proxy.Request({
      url: api.auditArticle,
      params: {
        articleIds: selectBatchList.value.join(",")
      }
    })
    if (!result) {
      return
    }
    tableRef.value.clearSelection()
    loadDataList()
  })
}
const columns = [
  {
    label: "用户信息",
    prop: "avatar",
    width: 200,
    scopedSlots: "userInfo",
  },
  {
    label: "封面",
    width: 100,
    prop: "cover",
    scopedSlots: "cover",
  },
  {
    label: "标题",
    scopedSlots: "titleInfo",
  },
  {
    label: "板块",
    width: 200,
    scopedSlots: "boardInfo",
  },
  {
    label: "互动信息",
    width: 150,
    scopedSlots: "interactionInfo",
  },
  {
    label: "是否有附件",
    prop: "attachment",
    width: 100,
    scopedSlots: "attachmentInfo",
  },
  {
    label: "状态信息",
    prop: "status",
    width: 100,
    scopedSlots: "statusInfo",
  },
  {
    label: "发布时间",
    prop: "postTime",
    width: 180,
  },
  {
    label: "操作",
    prop: "op",
    width: 80,
    scopedSlots: "op",
  },
]

const tableData = ref({})
const tabOptions = ref({
  selectType: 'checkbox', 
})

const loadDataList = async () => {
  let params = {
    pageNo: tableData.value.pageNo,
    pageSize: tableData.value.pageSize,
  }
  Object.assign(params, searchFormData.value)

  if (params?.boardIds?.length === 1) {
    params.pBoardId = params.boardIds[0]
  } else if (params?.boardIds?.length === 2) {
    params.pBoardId = params.boardIds[0]
    params.boardId = params.boardIds[1]
  }
  delete params.boardIds 

  let result = await proxy.Request({
    url: api.loadDataList,
    params: params,
  })
  if (!result) {
    return
  }
  tableData.value = result.data
}
//设置行多选
const setRowSelected = (rows) => {
  selectBatchList.value = []
  rows.forEach(item => {
    selectBatchList.value.push(item.articleId)
  })
}
//批量选择
const selectBatchList = ref([])
//置顶
const topArticle = (row) => {
  let isTop = row.topType === 1 ? 0 : 1
  let msg = isTop === 1 ? "置顶" : "取消置顶"
  proxy.Confirm(`你是否要${msg}该帖子?`, async () => {
    let result = await proxy.Request({
      url: api.topArticle,
      params: {
        articleId: row.articleId,
        topType: isTop
      }
    })
    if (!result) {
      return
    }
    tableRef.value.clearSelection()
    loadDataList()
  })
}
//审核 
const audit = (row) => {
  proxy.Confirm('你是否要审核这个帖子?', async () => {
    let result = await proxy.Request({
      url: api.auditArticle,
      params: {
        articleIds: row.articleId
      }
    })
    if (!result) {
      return
    }
    tableRef.value.clearSelection()
    loadDataList()
  })
}

//删除
const delArticle = (row) => {
  proxy.Confirm('你是否要删除所选帖子?', async () => {
    let result = await proxy.Request({
      url: api.delArticle,
      params: {
        articleIds: row.articleId
      }
    })
    if (!result) {
      return
    }
    tableRef.value.clearSelection()
    loadDataList()
  })
}
onMounted(() => {
  loadDataList()
})

//查看评论
const commentRef = ref()
const showComment = (articleId) => {
  commentRef.value.show(articleId)
}

</script>

<template>
  <div class="top-panel">
  <el-form :model="searchFormData" label-width="55px">
    <el-row>
      <el-col :span="5">
        <el-form-item label="标题" prop="titleFuzzy">
          <el-input
            placeholder="请输入标题"
            v-model="searchFormData.titleFuzzy"
            clearable
            @keyup.native="loadDataList"
          >
          </el-input>
        </el-form-item>
      </el-col>
      <el-col :span="5">
        <el-form-item label="昵称" prop="nickNameFuzzy">
          <el-input
            placeholder="请输入昵称"
            v-model="searchFormData.nickNameFuzzy"
            clearable
            @keyup.native="loadDataList"
          >
          </el-input>
        </el-form-item>
      </el-col>
      <el-col :span="5">
        <el-form-item label="板块" prop="boardIds">
          <el-cascader
            placeholder="请选择板块"
            :options="boardList"
            :props="boardProps"
            clearable
            v-model="searchFormData.boardIds"
            :style="{ width: '100%' }"
          >
          </el-cascader>
        </el-form-item>
      </el-col>
      <el-col :span="4">
      <el-form-item label="附件" prop="attachmentType">
        <el-select
          v-model="searchFormData.attachmentType"
          clearable
          placeholder="请选择"
          :style="{ width: '100%' }"
        >
          <el-option :value="1" label="有附件"></el-option>
          <el-option :value="0" label="无附件"></el-option>
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="5">
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="searchFormData.status"
          clearable
          placeholder="请选择状态"
          :style="{ width: '100%' }"
        >
          <el-option :value="-1" label="已删除"></el-option>
          <el-option :value="0" label="待审核"></el-option>
          <el-option :value="1" label="已审核"></el-option>
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="4">
      <el-form-item label="置顶" prop="topType">
        <el-select
          v-model="searchFormData.topType"
          clearable
          placeholder="请选择"
          :style="{ width: '100%' }"
        >
          <el-option :value="0" label="未置顶"></el-option>
          <el-option :value="1" label="已置顶"></el-option>
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="4" :style="{ 'padding-left': '10px' }">
      <el-button-group :style="{'display': 'flex'}">
        <el-button type="primary" @click="loadDataList">搜索</el-button>
        <el-button
          type="success"
          @click="auditBatch"
          :disabled="selectBatchList.length === 0"
        >批量审批</el-button>
        <el-button
          type="danger"
          @click="delBatch"
          :disabled="selectBatchList.length === 0"
        >批量删除</el-button>
      </el-button-group>
    </el-col>
    </el-row>
  </el-form>
 </div>
<div class="data-list">
  <Table
    ref="tableRef"
    :columns="columns"
    :fetch="loadDataList"
    :dataSource="tableData"
    :options="tabOptions"
    @rowSelected="setRowSelected"
   >
  <!-- 用户信息 -->
   <template #userInfo="{index, row}">
    <div class="user-info">
      <Avatar :userId="row.userId" :width="45"></Avatar>
      <div class="name-info">
        <div>
          <a
           :href="`${proxy.globalInfo.webDomin}user/${row.userId}`"
            class="a-link"
            target="_blank"
             >{{ row.nickName }}</a>
        </div>
        <div>{{ row.userIpAddress }}</div>
      </div>
    </div>
   </template>
   <!-- 封面 -->
    <template #cover="{index, row}">
      <Cover
       :cover="row.cover"
        :width="50"
        ></Cover>
    </template>
    <!-- 标题 -->
     <template #titleInfo="{index, row}">
      <a
      class="a-link"
      target="_blank"
      tag="a"
      :href="`${proxy.globalInfo.webDomin}post/${row.articleId}`"
      >
      {{ row.title }}
      </a>
     </template>
     <!-- 板块管理 -->
      <template #boardInfo="{index, row}">
        <div>
          <span>{{ row.pBoardName }}</span>
          <span v-if="row.boardName">{{ row.boardName }}</span>
        </div>
      </template>
      <!-- 互动管理 -->
      <template #interactionInfo="{index, row}">
        <div>
          <div>阅读: {{ row.readCount }}</div>
          <div>点赞: {{ row.goodCount }}</div>
          <div>评论: {{ row.commentCount }}
            <span
             v-if="row.commentCount > 0"
             class="a-link"
             @click="showComment(row.articleId)"
              >查看评论</span>
          </div>
        </div>
      </template>
      <!-- 附件管理 -->
      <template #attachmentInfo="{index, row}">
        <div>
          <span v-if="!row.attachmentType">无附件</span>
          <a v-else
           class="a-link"
           @click="ArticleAttachmentRef.show(row.nickName, row.articleId)"
           
            >查看附件</a>
        </div>
      </template>
      <!-- 状态管理 -->
      <template #statusInfo="{index, row}">
        <div>
          <div v-if="row.status === 1" :style="{'color': 'green'}">已审核</div>
          <div v-if="row.status === 0" :style="{'color': 'blue'}">待审核</div>
          <div v-if="row.status === -1" :style="{'color': 'red'}">已删除</div>
          <div v-if="row.topType === 1" :style="{'color': 'blue'}">已置顶</div>
          <div v-else>未置顶</div>
        </div>
      </template>
      <!-- 操作信息-->
      <template #op="{ index, row }">
        <div class="op" v-if="row.status !== -1">
          <el-dropdown trigger="click">
            <span class="iconfont icon-more"></span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="updateBoard(row)">修改板块</el-dropdown-item>
                <el-dropdown-item
                  @click="topArticle(row)"
                  v-if="row.topType === 1 && row.status === 1"
                >取消置顶</el-dropdown-item>
                <el-dropdown-item
                  @click="topArticle(row)"
                  v-if="row.topType === 0 && row.status === 1"
                >置顶</el-dropdown-item>
                <el-dropdown-item @click="delArticle(row)">删除</el-dropdown-item>
                <el-dropdown-item @click="audit(row)" v-if="row.status === 0">审核</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </template>
  </Table>
  <!-- 修改板块 -->
  <ArticleBoard ref="articleBoardRef" @reload="loadDataList" ></ArticleBoard>
  <!-- 附件信息 -->
  <ArticleAttachment ref="ArticleAttachmentRef"></ArticleAttachment>
  <!-- 评论信息 -->
   <ArticleComment ref="commentRef"></ArticleComment>
</div>
</template>

<style scoped>
.data-list {
  .user-info {
    display: flex;
    align-items: center;
    .name-info {
      margin-left: 5px;
      font-size: 13px;
    }
  }
  .op {
    display: flex;
    align-items: center;
    .iconfont {
      cursor: pointer;
    }
  }
}

</style>