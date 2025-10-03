<script setup>
import { getCurrentInstance } from 'vue';

const {proxy} = getCurrentInstance()

const props = defineProps({
    cover: {
        type: String,
    },
    width: {
        type: Number,
        default: 100,
    },
})
const localImage = new URL('@/assets/default.png', import.meta.url).href
</script>

<template>
    <div class="cover">
        <el-image
          v-if="cover"
            :style="{width: width + 'px', height: width + 'px'}" 
            fit="scale-down"
            :src="proxy.globalInfo.imageUrl + cover"
        >
        </el-image>
        <el-image v-else
           :style="{width: width + 'px', height: width + 'px'}" 
            fit="scale-down"
            :src="localImage"
        ></el-image>
    </div>
</template>

<style scoped>
.cover {
    justify-content: center;
    display: flex;
    overflow: hidden;
}
</style>