// src\components\Pagination.vue
<template>
  <div v-if="totalPages > 1" class="pagination-container">
    <!-- Items count display -->
    <div class="items-info">
      Showing {{ startItem }} to {{ endItem }} of {{ totalItems }} {{ itemLabel }}
    </div>
    
    <div class="pagination">
      <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="pagination-button">
        &laquo;
      </button>

      <button v-for="page in visiblePages" :key="page" @click="changePage(page)" :class="{ active: currentPage === page }"
        class="pagination-button">
        {{ page }}
      </button>

      <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="pagination-button">
        &raquo;
      </button>
    </div>
  </div>
</template>
  
<script>
export default {
  name: 'Pagination',
  props: {
    totalItems: {
      type: Number,
      required: true
    },
    itemsPerPage: {
      type: Number,
      default: 8
    },
    currentPage: {
      type: Number,
      default: 1
    },
    maxVisibleButtons: {
      type: Number,
      default: 5
    },
    itemLabel: {
      type: String,
      default: 'items'
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.totalItems / this.itemsPerPage);
    },
    visiblePages() {
      const range = [];
      const half = Math.floor(this.maxVisibleButtons / 2);
      let start = Math.max(this.currentPage - half, 1);
      const end = Math.min(start + this.maxVisibleButtons - 1, this.totalPages);

      if (end - start + 1 < this.maxVisibleButtons) {
        start = Math.max(end - this.maxVisibleButtons + 1, 1);
      }

      for (let i = start; i <= end; i++) {
        range.push(i);
      }

      return range;
    },
    startItem() {
      return (this.currentPage - 1) * this.itemsPerPage + 1;
    },
    endItem() {
      return Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
    }
  },
  methods: {
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.$emit('page-changed', page);
      }
    }
  }
};
</script>
  
<style scoped>
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-top: 20px;
  gap: 10px;
}

.items-info {
  color: #666;
  font-size: 15px;
  flex-shrink: 0;
}

.pagination {
  display: flex;
  gap: 5px;
  flex-shrink: 0;
}

.pagination-button {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background-color: white;
  color: var(--primary);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.pagination-button:hover:not(.active):not(:disabled) {
  background-color: #f0e6f3;
}

.pagination-button.active {
  background-color: var(--primary);
  color: white;
  border-color: var(--primary);
}

.pagination-button:disabled {
  color: #ccc;
  cursor: not-allowed;
}

/* Mobile responsive adjustments */
@media (max-width: 768px) {
  .pagination-container {
    gap: 8px;
  }
  
  .items-info {
    font-size: 13px;
    line-height: 1.2;
  }
  
  .pagination {
    gap: 3px;
  }
  
  .pagination-button {
    padding: 6px 8px;
    font-size: 14px;
    min-width: 32px;
  }
}

@media (max-width: 480px) {
  .items-info {
    font-size: 12px;
  }
  
  .pagination-button {
    padding: 5px 6px;
    font-size: 13px;
    min-width: 28px;
  }
  
  .pagination {
    gap: 2px;
  }
}
</style>