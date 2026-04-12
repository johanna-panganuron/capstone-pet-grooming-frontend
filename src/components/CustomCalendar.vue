<template>
    <div class="custom-calendar">
      <!-- Calendar Header -->
      <div class="calendar-header">
        <button @click="previousMonth" class="nav-btn" type="button">
          <i class="fas fa-chevron-left"></i>
        </button>
        <h3 class="calendar-title">{{ currentMonthYear }}</h3>
        <button @click="nextMonth" class="nav-btn" type="button">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
  
      <!-- Weekday Headers -->
      <div class="calendar-weekdays">
        <div v-for="day in weekdays" :key="day" class="weekday">{{ day }}</div>
      </div>
  
      <!-- Calendar Days -->
      <div class="calendar-days">
        <button
          v-for="(day, index) in calendarDays"
          :key="index"
          type="button"
          class="calendar-day"
          :class="{
            'other-month': !day.isCurrentMonth,
            'today': day.isToday,
            'selected': day.isSelected,
            'disabled': day.isDisabled
          }"
          :disabled="day.isDisabled"
          @click="selectDate(day)"
        >
          {{ day.day }}
        </button>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'CustomCalendar',
    props: {
      modelValue: {
        type: [String, Date],
        default: null
      },
      minDate: {
        type: [String, Date],
        default: null
      },
      maxDate: {
        type: [String, Date],
        default: null
      }
    },
    emits: ['update:modelValue'],
    data() {
      return {
        currentDate: new Date(),
        weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      };
    },
    computed: {
      currentMonthYear() {
        return this.currentDate.toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric'
        });
      },
      calendarDays() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const prevLastDay = new Date(year, month, 0);
        
        const firstDayOfWeek = firstDay.getDay();
        const lastDateOfMonth = lastDay.getDate();
        const prevLastDate = prevLastDay.getDate();
        
        const days = [];
        
        // Previous month days
        for (let i = firstDayOfWeek; i > 0; i--) {
          const date = new Date(year, month - 1, prevLastDate - i + 1);
          days.push(this.createDayObject(date, false));
        }
        
        // Current month days
        for (let i = 1; i <= lastDateOfMonth; i++) {
          const date = new Date(year, month, i);
          days.push(this.createDayObject(date, true));
        }
        
        // Next month days to fill the grid
        const remainingDays = 42 - days.length;
        for (let i = 1; i <= remainingDays; i++) {
          const date = new Date(year, month + 1, i);
          days.push(this.createDayObject(date, false));
        }
        
        return days;
      }
    },
    methods: {
      createDayObject(date, isCurrentMonth) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);
        
        const selectedDate = this.modelValue ? new Date(this.modelValue) : null;
        if (selectedDate) selectedDate.setHours(0, 0, 0, 0);
        
        const minDate = this.minDate ? new Date(this.minDate) : null;
        if (minDate) minDate.setHours(0, 0, 0, 0);
        
        const maxDate = this.maxDate ? new Date(this.maxDate) : null;
        if (maxDate) maxDate.setHours(0, 0, 0, 0);
        
        let isDisabled = false;
        if (minDate && date < minDate) isDisabled = true;
        if (maxDate && date > maxDate) isDisabled = true;
        
        return {
          date: date,
          day: date.getDate(),
          isCurrentMonth: isCurrentMonth,
          isToday: date.getTime() === today.getTime(),
          isSelected: selectedDate && date.getTime() === selectedDate.getTime(),
          isDisabled: isDisabled
        };
      },
      selectDate(day) {
        if (day.isDisabled) return;
        
        const year = day.date.getFullYear();
        const month = String(day.date.getMonth() + 1).padStart(2, '0');
        const date = String(day.date.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${date}`;
        
        this.$emit('update:modelValue', dateString);
      },
      previousMonth() {
        this.currentDate = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth() - 1,
          1
        );
      },
      nextMonth() {
        this.currentDate = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth() + 1,
          1
        );
      }
    },
    watch: {
      modelValue(newVal) {
        if (newVal) {
          const date = new Date(newVal);
          this.currentDate = new Date(date.getFullYear(), date.getMonth(), 1);
        }
      }
    },
    mounted() {
      if (this.modelValue) {
        const date = new Date(this.modelValue);
        this.currentDate = new Date(date.getFullYear(), date.getMonth(), 1);
      }
    }
  };
  </script>
  
  <style scoped>
  .custom-calendar {
    background: white;
    border: 2px solid #e5e7eb;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }
  
  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    background: var(--primary);
    padding: 16px;
    border-radius: 12px;
  }
  
  .calendar-title {
    color: white;
    font-size: 20px;
    font-weight: 600;
    margin: 0;
  }
  
  .nav-btn {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }
  
  .nav-btn:hover {
    background: rgba(255, 255, 255, 0.3);
  }
  
  .calendar-weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 8px;
    margin-bottom: 12px;
  }
  
  .weekday {
    text-align: center;
    font-weight: 600;
    color: #6b7280;
    font-size: 16px;
    padding: 12px 0;
  }
  
  .calendar-days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 8px;
  }
  
  .calendar-day {
    aspect-ratio: 1;
    min-height: 56px;
    border: 2px solid transparent;
    border-radius: 12px;
    background: white;
    color: #374151;
    font-size: 18px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .calendar-day:not(.disabled):not(.other-month):hover {
    background: rgba(98, 54, 105, 0.15);
    color: var(--primary);
    transform: scale(1.05);
    border-color: var(--primary);
  }
  
  .calendar-day.other-month {
    color: #d1d5db;
    opacity: 0.5;
  }
  
  .calendar-day.today {
    border-color: var(--primary);
    color: var(--primary);
    font-weight: 600;
  }
  
  .calendar-day.selected {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
    font-weight: 600;
  }
  
  .calendar-day.selected:hover {
    background: var(--primary-hover);
    border-color: var(--primary-hover);
  }
  
  .calendar-day.disabled {
    color: #d1d5db;
    background: #f9fafb;
    cursor: not-allowed;
    opacity: 0.6;
  }
  
  .calendar-day.disabled:hover {
    transform: none;
    background: #f9fafb;
    border-color: transparent;
  }
  
  @media (max-width: 768px) {
    .calendar-day {
      min-height: 48px;
      font-size: 16px;
    }
    
    .weekday {
      font-size: 14px;
    }
    
    .calendar-title {
      font-size: 18px;
    }
  }
  </style>