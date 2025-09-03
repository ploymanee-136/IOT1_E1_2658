<template>
  <v-container fluid class="pa-6 dashboard">
    <v-row justify="center">
      <v-col cols="12" md="6">
        <v-card class="pa-6 card-glass" elevation="10">
          <v-card-title class="d-flex justify-space-between align-center">
            <div class="d-flex align-center">
              <v-icon large color="amber">mdi-lightbulb</v-icon>
              <span class="ml-3 font-weight-bold text-h6">ควบคุมอุปกรณ์</span>
            </div>
            <v-btn color="primary" variant="outlined" @click="goshow">📊 showData</v-btn>
          </v-card-title>

          <v-divider class="my-3"></v-divider>

          <v-card-text class="text-center">
            <p class="text-subtitle-1">สถานะปัจจุบัน</p>
            <v-chip
              :color="sensor.deviceState ? 'green' : 'red'"
              class="ma-2"
              text-color="white"
              size="large"
              pill
            >
              <v-icon left>{{ sensor.deviceState ? 'mdi-lightbulb-on' : 'mdi-lightbulb-off' }}</v-icon>
              {{ sensor.deviceState ? 'เปิด' : 'ปิด' }}
            </v-chip>
          </v-card-text>

          <v-card-actions class="d-flex justify-center gap-4">
            <v-btn
              color="success"
              size="large"
              class="px-6"
              @click="toggleDevice(true)"
            >
              <v-icon left>mdi-power</v-icon>
              เปิดไฟ
            </v-btn>

            <v-btn
              color="error"
              size="large"
              class="px-6"
              @click="toggleDevice(false)"
            >
              <v-icon left>mdi-power-off</v-icon>
              ปิดไฟ
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      sensor: {
        deviceState: false,
      },
    };
  },
  mounted() {
    this.fetchSensor();
  },
  methods: {
    async fetchSensor() {
      try {
        const res = await axios.get("http://localhost:7000/sensor");
        this.sensor = res.data;
      } catch (err) {
        console.error("ดึง sensor ไม่สำเร็จ:", err);
      }
    },
    async toggleDevice(state) {
      try {
        await axios.post("http://localhost:7000/device", { state });
        setTimeout(() => this.fetchSensor(), 800);
      } catch (err) {
        console.error("ส่งคำสั่งไม่สำเร็จ:", err);
      }
    },
    goshow() {
      this.$router.push("/showdata");
    },
  },
};
</script>

<style scoped>
.dashboard {
  background: linear-gradient(135deg, #4facfe, #005ab3);
  min-height: 100vh;
}

.card-glass {
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.9) !important;
  backdrop-filter: blur(12px);
}
</style>
