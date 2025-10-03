<script setup>
import { ref, getCurrentInstance, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const {proxy} = getCurrentInstance()
const router = useRouter()
const route = useRoute()

const api = {
  loadBoard: "/board/loadBoard",
  saveBoard: "/board/saveBoard",
  delBoard: "/board/delBoard",
  changeBoardSort: "/board/changeBoardSort",
}

const postTypeMap = {
  0: '只允许管理员发帖',
  1: "任何人都可以发帖",
}
const columns = [
  {
    label: "封面",
    prop: "cover",
    width: 80,
    scopedSlots: "cover",
  },
  {
    label: "板块信息",
    prop: "boardName",
    width: 210,
    scopedSlots: "boardInfo",
  },
  {
    label: "简介",
    prop: "boardDesc",
  },
  {
    label: "操作",
    prop: "op",
    width: 190,
    scopedSlots: "op",
  },
];

const dataTableRef = ref()
const tableData = ref({})
const tableOptions = {
  exHeight: 100,
}

const currentRow = ref(null) 
//记住修改的行, 防止刷新时选中状态丢失

const loadDataList = async() => {

  let result = await proxy.Request({
    url: api.loadBoard,
  })
  if (!result) {
    return
  }

  if (result.data.length === 0) {
    // 列表为空，清空选中
    rowClick(null)
    return
  }

  tableData.value.list = result.data

  let rowToSelect = null

    rowToSelect = result.data.find((item) => {
    return item.boardId === currentRow.value?.boardId
  })
  rowClick(rowToSelect)
}

loadDataList()

const rowClick = (row) => {
  currentRow.value = row
  tableChildData.value.list = row?.children
  nextTick(() => {
    dataTableRef.value.setCurrentRow("boardId", row?.boardId )
  })
}

//二级板块信息
const tableChildData = ref({})

//新增修改
const dialogConfig = ref({
  show: false,
  title: "修改板块",
  buttons: [
    {
      type: "primary",
      text: "确定",
      click: (e) => {
        submitForm();
      },
    },
  ],
})
const formData = ref({})
const formDataRef = ref()
const rules = {
  boardName: [
    {required: true, message: '请输入板块名称'}
  ],
  postType: [
    {required: true, message: '请选择发帖权限'}
  ],
}

const showEdit = (opType, boardType, data) => {
  dialogConfig.value.show = true
  nextTick(() => {
    formDataRef.value.resetFields()
    if (opType === 'add') {
      dialogConfig.value.title = boardType === 0 
      ? '新增板块' : '新增二级板块'
      formData.value = {}
    } else if (opType === 'update') {
      dialogConfig.value.title = boardType === 0 
      ? '修改板块' : '修改二级板块'
      formData.value = {...data}
      if (formData.value.cover) {
        formData.value.cover = {
          imageUrl: formData.value.cover
        }
      }
    }
    formData.value.boardType = boardType
    // console.log('form1', formData.value)
    if (boardType === 1) {
      // console.log(currentRow.value)
      formData.value.pBoardName = currentRow.value?.boardName
      formData.value.pBoardId = currentRow.value?.boardId
    } else {
      formData.value.pBoardId = 0
    }
    // console.log('form2', formData.value)
  })
}

const submitForm = () => {
  formDataRef.value.validate(async (valid) => {
    if (!valid) {
      return;
    }
    let params = {};
    Object.assign(params, formData.value);
    delete params.children

    if (!(params.cover instanceof File)) {
      delete params.cover
    }
    let result = await proxy.Request({
      url: api.saveBoard,
      params: params,
    });
    if (!result) {
      return;
    }
    dialogConfig.value.show = false
    proxy.Message.success("保存成功")
    loadDataList()
  });
}

//删除
const del = (data) => {
  proxy.Confirm(`你确定要删除板块${data.boardName}吗?`, async() => {
    let result = await proxy.Request({
      url: api.delBoard,
      params: {
        boardId: data.boardId,
      }
    })
    if (!result) {
      return
    }
    //如果删除所选中的清除选中
    if (data.boardId === currentRow.value?.boardId) {
      currentRow.value = null
    }
    proxy.Message.success("删除成功")
    loadDataList()
  })
}
//修改操作
const changeSort = (index, type, boardType) => {
  let dataList = boardType === 1 
  ? tableChildData.value.list : tableData.value.list

  if (type === 'down' && index === dataList.length - 1
    || type === 'up' && index === 0) {
    return
  }

  let data = dataList[index]
  let number = type === 'dowm' ? -1 : 1
  dataList.splice(index, 1) //删除
  dataList.splice(index - number, 0, data) //插入
  
  let boardIdList = []
  dataList.forEach(element => {
    boardIdList.push(element.boardId)
  })

  let result = proxy.Request({
    url: api.changeBoardSort,
    params: {
      boardIds: boardIdList.join(",")
    }
  })
  if (!result) {
    return
  }
  proxy.Message.success("排序成功")
}

</script>

<template>
<div class="top-panel">
  <el-button type="primary" @click="showEdit('add', 0)">新增板块</el-button>
</div>
<el-row :gutter="10" :style="{'margin-top': '10px'}">
  <el-col :span="14">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>一级板块</span>
        </div>
      </template>
      <Table
        :columns="columns"
        :showPagination="false"
        :dataSource="tableData"
        :fetch="loadDataList"
        :options="tableOptions"
        ref="dataTableRef"
        @rowClick="rowClick"
      >
      <!-- 封面 -->
      <template #cover="{index, row}">
        <Cover :cover="row.cover"></Cover>
      </template>
      <!-- 板块 -->
       <template #boardInfo="{index, row}">
        <div>板块名称: {{ row.boardName }}</div>
        <div>发帖权限: {{ postTypeMap[row.postType] }}</div>
      </template>
      <!-- 操作-->
      <template #op="{ index, row }">
        <div class="op">
          <a
            href="javascript:void(0)"
            class="a-link"
            @click="showEdit('update', 0, row)"
          >修改</a>
          <el-divider direction="vertical" />
          <a href="javascript:void(0)" class="a-link" @click="del(row)">删除</a>
          <el-divider direction="vertical" />
          <a
            href="javascript:void(0)"
            :class="[index === 0 ? 'not-allow' : 'a-link']"
            @click="changeSort(index, 'up', 0)"
          >上移</a>
          <el-divider direction="vertical" />
          <a
            href="javascript:void(0)"
            :class="[
              index === tableData.list.length - 1 ? 'not-allow' : 'a-link',
            ]"
            @click="changeSort(index, 'down', 0)"
          >下移</a>
        </div>
      </template>
    </Table>
    </el-card>
  </el-col>
  <el-col :span="10">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>二级板块</span>
          <a
          v-if="currentRow"
           href="javascript:void(0)"
           class="a-link"
           @click="showEdit('add', 1)"
           >新增二级板块</a>
        </div>
      </template>
      <Table
        :columns="columns"
        :showPagination="false"
        :dataSource="tableChildData"
        :options="tableOptions"
      >
      <!-- 封面 -->
      <template #cover="{index, row}">
        <Cover :cover="row?.cover"></Cover>
      </template>
      <!-- 板块 -->
       <template #boardInfo="{index, row}">
        <div>板块名称: {{ row.boardName }}</div>
        <div>发帖权限: {{ postTypeMap[row.postType] }}</div>
      </template>
      <!-- 操作-->
      <template #op="{ index, row }">
        <div class="op">
          <a
            href="javascript:void(0)"
            class="a-link"
            @click="showEdit('update', 1, row)"
          >修改</a>
          <el-divider direction="vertical" />
          <a href="javascript:void(0)" class="a-link" @click="del(row)">删除</a>
          <el-divider direction="vertical" />
          <a
            href="javascript:void(0)"
            :class="[index === 0 ? 'not-allow' : 'a-link']"
            @click="changeSort(index, 'up', 1)"
          >上移</a>
          <el-divider direction="vertical" />
          <a
            href="javascript:void(0)"
            :class="[
              index === tableChildData.list.length - 1 ? 'not-allow' : 'a-link',
            ]"
            @click="changeSort(index, 'down', 1)"
          >下移</a>
        </div>
      </template>
     </Table>
    </el-card>
  </el-col>
</el-row>
<!-- 新增的弹窗 -->
<Dialog
  :show="dialogConfig.show"
  :title="dialogConfig.title"
  :buttons="dialogConfig.buttons"
  width="550px"
  @close="dialogConfig.show = false"
>
  <el-form
    :model="formData"
    :rules="rules"
    ref="formDataRef"
    label-width="110px"
  >
    <el-form-item
      label="一级板块"
      prop="boardName"
      v-if="formData.boardType === 1"
    >
      {{ formData.pBoardName }}
    </el-form-item>
    <el-form-item label="板块名称" prop="boardName">
      <el-input placeholder="请输入名称" v-model="formData.boardName"></el-input>
    </el-form-item>
    <el-form-item label="发帖权限" prop="postType">
      <el-radio-group v-model="formData.postType">
        <el-radio :label="1">{{ postTypeMap[1] }}</el-radio>
        <el-radio :label="0">{{ postTypeMap[0] }}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="封面" prop="cover">
      <CoverUpload v-model="formData.cover"></CoverUpload>
    </el-form-item>
    <el-form-item label="简介" prop="boardDesc">
      <el-input
        v-model="formData.boardDesc"
        type="textarea"
        placeholder="请输入简介"
        :autosize="{ minRows: 4, maxRows: 4 }"
      ></el-input>
    </el-form-item>
  </el-form>
</Dialog>
</template>

<style scoped>
.not-allow {
  cursor: not-allowed;
  color: #ddd;
  text-decoration: none;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.a-link {
  font-size: 13px;
}
</style>