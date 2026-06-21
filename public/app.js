(function () {
  const orderPage = document.querySelector("[data-page='order']");

  function getQueryParams() {
    return new URLSearchParams(window.location.search);
  }

  function createOption(value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  }

  function findCategory(products, categoryName) {
    return products.find((category) => category.category === categoryName);
  }

  function findProduct(category, productId) {
    if (!category) {
      return null;
    }

    return category.products.find((product) => product.id === productId);
  }

  function findOption(product, optionId) {
    if (!product) {
      return null;
    }

    return product.options.find((option) => option.id === optionId);
  }

  function populateSelect(select, options, placeholder) {
    select.innerHTML = "";
    select.appendChild(createOption("", placeholder));
    options.forEach((item) => select.appendChild(item));
  }

  async function initOrderForm() {
    const categorySelect = document.getElementById("categorySelect");
    const productSelect = document.getElementById("productSelect");
    const optionSelect = document.getElementById("optionSelect");
    const priceInput = document.getElementById("priceInput");

    if (!categorySelect || !productSelect || !optionSelect || !priceInput) {
      return;
    }

    const params = getQueryParams();
    const selectedCategory = params.get("category") || "";
    const selectedProductId = params.get("productId") || "";
    const selectedOptionId = params.get("optionId") || "";
    let products = [];

    try {
      const response = await fetch("/api/products");
      products = await response.json();
    } catch (error) {
      categorySelect.innerHTML = "";
      categorySelect.appendChild(createOption("", "Không tải được sản phẩm"));
      return;
    }

    function updateCategories() {
      const options = products.map((category) => createOption(category.category, category.category));
      populateSelect(categorySelect, options, "Chọn danh mục");

      if (selectedCategory && findCategory(products, selectedCategory)) {
        categorySelect.value = selectedCategory;
      }

      updateProducts();
    }

    function updateProducts() {
      const category = findCategory(products, categorySelect.value);
      const productOptions = category
        ? category.products.map((product) => createOption(product.id, product.name))
        : [];

      populateSelect(productSelect, productOptions, category ? "Chọn sản phẩm" : "Chọn danh mục trước");

      if (category && selectedProductId && findProduct(category, selectedProductId)) {
        productSelect.value = selectedProductId;
      }

      updateOptions();
    }

    function updateOptions() {
      const category = findCategory(products, categorySelect.value);
      const product = findProduct(category, productSelect.value);
      const optionOptions = product
        ? product.options.map((option) => createOption(option.id, `${option.name} - ${option.priceLabel}`))
        : [];

      populateSelect(optionSelect, optionOptions, product ? "Chọn gói" : "Chọn sản phẩm trước");

      if (product && selectedOptionId && findOption(product, selectedOptionId)) {
        optionSelect.value = selectedOptionId;
      }

      updatePrice();
    }

    function updatePrice() {
      const category = findCategory(products, categorySelect.value);
      const product = findProduct(category, productSelect.value);
      const option = findOption(product, optionSelect.value);
      priceInput.value = option ? option.priceLabel : "";
    }

    categorySelect.addEventListener("change", updateProducts);
    productSelect.addEventListener("change", updateOptions);
    optionSelect.addEventListener("change", updatePrice);

    updateCategories();
  }

  function initDeleteConfirm() {
    document.querySelectorAll(".delete-order-form").forEach((form) => {
      form.addEventListener("submit", function (event) {
        const confirmed = window.confirm("Bạn chắc chắn muốn xóa đơn này?");
        if (!confirmed) {
          event.preventDefault();
        }
      });
    });
  }

  if (orderPage) {
    initOrderForm();
  }

  initDeleteConfirm();
})();
