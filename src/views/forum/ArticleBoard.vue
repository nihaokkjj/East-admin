<script setup>
import { ref, getCurrentInstance, nextTick } from 'vue';
import BoardList from './BoardList.vue';

const {proxy} = getCurrentInstance()
const api = {
  loadBoard: "board/loadBoard",
  updateBoard: "/forum/updateBoard",
}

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
});

const emit = defineEmits(['reload'])
const submitForm = async () => {
  formDataRef.value.validate(async (valid) => {
    if (!valid) {
      return 
    }

    let params = {
      articleId: formData.value.articleId,
    }
    params.boardIds = formData.value.boardIds

    if (params?.boardIds?.length === 1) {
      params.pBoardId = params.boardIds[0]
    } else if (params?.boardIds?.length === 2) {
      params.pBoardId = params.boardIds[0]
      params.boardId = params.boardIds[1]
    }
    delete params.boardIds 

    let result = await proxy.Request({
      url: api.updateBoard,
      params: params,
    })
    if (!result) {
      return
    }
    dialogConfig.value.show = false
    proxy.Message.success("修改成功")

    emit("reload")
  })
}

const updateBoard = (data) => {
  dialogConfig.value.show = true
  nextTick(() => {
    formDataRef.value.resetFields()
    data.boardIds = []
    data.boardIds.push(data.pBoardId)
    if (data.boardId) {
      data.boardIds.push(data.boardId)
    }
    formData.value = data
  })
}

defineExpose({updateBoard})

const formData = ref({})
const formDataRef = ref()

// 板块信息
const boardProps = {
  multiple: false,
  checkStrictly: true,
  value: "boardId",
  label: "boardName",
};
const boardList = ref([]);
const loadBoardList = async () => {
  let result = await proxy.Request({
    url: api.loadBoard,
  });
  if (!result) {
    return;
  }
  boardList.value = result.data;
};
loadBoardList();

const rules = {
  boardIds: [
    {required: true, message: "请选择板块"},
  ]
}

</script>

<template>
<div>
  <Dialog
    :show="dialogConfig.show"
    :title="dialogConfig.title"
    :buttons="dialogConfig.buttons"
    width="400px"
    :showCancel="false"
    @close="dialogConfig.show = false">
    <el-form
      :model="formData"
      :rules="rules"
      ref="formDataRef"
      label-width="80px"
    >
      <!-- input输入 -->
      <el-form-item label="标题">
        {{ formData.title }}
      </el-form-item>
      <el-form-item label="板块" prop="boardIds">
        <el-cascader
          :props="boardProps"
          :options="boardList"
          clearable
          placeholder="请选择板块"
          v-model="formData.boardIds"
          :style="{width: '100%'}"
        ></el-cascader>
      </el-form-item>
    </el-form>
  </Dialog>
</div>
</template>

<style scoped>

</style>