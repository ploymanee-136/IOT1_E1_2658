<template>
  <div class="dashboard">
    <header class="top">
      <h1>แดชบอร์ดสวิตช์ไฟ</h1>
      <div class="actions">
        <button @click="setAll(true)">เปิดทั้งหมด</button>
        <button @click="setAll(false)" class="secondary">ปิดทั้งหมด</button>
      </div>
    </header>

    <p class="summary">
      ทั้งหมด: {{ devices.length }} | เปิดอยู่: {{ onCount }}
    </p>

    <ul class="grid">
      <li
        v-for="d in devices"
        :key="d.id"
        class="card"
        :aria-label="`การ์ด ${d.name}`"
      >
        <div class="row">
          <h3>{{ d.name }}</h3>
          <label class="switch">
            <input
              type="checkbox"
              v-model="d.on"
              @change="onToggle(d)"
              :aria-label="`สลับ ${d.name}`"
            />
            <span class="slider" />
          </label>
        </div>
        <p class="status" :class="{ on: d.on }">
          สถานะ: <strong>{{ d.on ? "เปิด" : "ปิด" }}</strong>
        </p>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { reactive, computed } from "vue";

// ข้อมูลตัวอย่าง (แก้ชื่อ/จำนวนได้)
const devices = reactive([
  { id: 1, name: "ห้องนั่งเล่น", on: false },
  { id: 2, name: "ห้องครัว", on: true },
  { id: 3, name: "ห้องนอน", on: false },
]);

function setAll(state) {
  devices.forEach((d) => (d.on = state));
}

function onToggle(d) {
  // จุดเชื่อมต่อ API / MQTT สามารถต่อจากตรงนี้ได้
  // ตัวอย่าง: publish(`/home/light/${d.id}` , d.on)
  // console.log('toggle', d)
}

const onCount = computed(() => devices.filter((d) => d.on).length);
</script>

<style scoped>
:root {
  color-scheme: light dark;
}
.dashboard {
  max-width: 960px;
  margin: 24px auto;
  padding: 16px;
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.top h1 {
  font-size: 20px;
  margin: 0;
}
.actions {
  display: flex;
  gap: 8px;
}
button {
  appearance: none;
  border: 0;
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  background: #10b981;
  color: white;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}
button.secondary {
  background: #0f172a;
}
button:active {
  transform: translateY(1px);
}
.summary {
  color: #64748b;
  margin: 12px 0 16px;
  font-size: 14px;
}
.grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
}
.card {
  background: var(--card, white);
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.status {
  margin: 8px 0 0;
  color: #475569;
}
.status.on {
  color: #059669;
}

/* สวิตช์ง่ายๆ */
.switch {
  position: relative;
  width: 52px;
  height: 30px;
}
.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.slider {
  position: absolute;
  inset: 0;
  background: #cbd5e1;
  border-radius: 999px;
  transition: 0.2s;
}
.slider::before {
  content: "";
  position: absolute;
  height: 22px;
  width: 22px;
  left: 4px;
  top: 4px;
  background: white;
  border-radius: 999px;
  transition: 0.2s;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}
.switch input:checked + .slider {
  background: #22c55e;
}
.switch input:checked + .slider::before {
  transform: translateX(22px);
}
</style>
