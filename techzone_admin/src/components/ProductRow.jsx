import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, categoryMap, onDelete }) {
  const isActive = product.status === 'active';
  const formattedPrice = `${new Intl.NumberFormat('vi-VN').format(product.price)} ₫`;
  const categoryLabel =
    categoryMap?.[product.category] || categoryNames[product.category] || product.category;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formattedPrice}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Tạm hết</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'tag green' : 'tag gray'}
        >
          {isActive ? 'Đang kinh doanh' : 'Ngừng kinh doanh'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="acts">
          <Link
            to={`/products/${product.id}/edit`}
            data-testid="edit-button"
            className="btn"
          >
            Sửa
          </Link>
          <button
            type="button"
            data-testid="delete-button"
            className="btn red"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
