import { Link } from "react-router-dom";
import { categoryNames } from "../data/sample.js";

export default function ProductRow({
  product,
  catMap = categoryNames,
  onDelete,
}) {
  const active = product.status === "active";
  const price = `${new Intl.NumberFormat("vi-VN").format(product.price)} ₫`;
  return (
    <tr data-testid="product-row">
      <td data-label="Tên sản phẩm">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">
        {catMap[product.category] ||
          categoryNames[product.categoryId] ||
          product.category}
      </td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="red">Tạm hết</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={active ? "tag green" : "tag gray"}
        >
          {active ? "Đang kinh doanh" : "Ngừng kinh doanh"}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="acts">
          <Link
            to={`products/${product.id}/edit`}
            data-testid="edit-button"
            className="btn"
          >
            Sửa
          </Link>
          <button
            type="button"
            data-testid="delete-button"
            className="btn red"
            onClick={() => onDelete(product.id)}
          >
            Xóa
          </button>
        </div>
      </td>
    </tr>
  );
}
