import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const LIMIT = 12;

function buildSearchParams({ q, category, status, page }) {
  const next = new URLSearchParams();
  if (q) next.set('q', q);
  if (category) next.set('category', category);
  if (status) next.set('status', status);
  if (page > 1) next.set('page', String(page));
  return next;
}

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const qUrl = (searchParams.get('q') || '').trim();
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const rawPage = searchParams.get('page');
  const parsedPage = Number(rawPage);
  const page =
    rawPage !== null && Number.isInteger(parsedPage) && parsedPage >= 1
      ? parsedPage
      : 1;

  const [searchInput, setSearchInput] = useState(qUrl);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, total, loading, error } = useProductSearch(
    { q: qUrl, category, status, page, limit: LIMIT },
    reloadKey,
  );

  const totalPages = total > 0 ? Math.ceil(total / LIMIT) : 1;

  useEffect(() => {
    let cancelled = false;
    api
      .get('/categories')
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setCategories(list);
        const map = {};
        for (const item of list) {
          map[item.id] = item.name;
        }
        setCategoryMap(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setSearchInput(qUrl);
  }, [qUrl]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === qUrl) return;
      setSearchParams(
        buildSearchParams({ q: trimmed, category, status, page: 1 }),
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, qUrl, category, status, setSearchParams]);

  useEffect(() => {
    if (rawPage !== null && (!Number.isInteger(parsedPage) || parsedPage < 1)) {
      setSearchParams(
        buildSearchParams({ q: qUrl, category, status, page: 1 }),
        { replace: true },
      );
    }
  }, [rawPage, parsedPage, qUrl, category, status, setSearchParams]);

  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      setSearchParams(
        buildSearchParams({ q: qUrl, category, status, page: totalPages }),
        { replace: true },
      );
    }
  }, [loading, error, total, page, totalPages, qUrl, category, status, setSearchParams]);

  function handleCategoryChange(e) {
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: e.target.value,
        status,
        page: 1,
      }),
    );
  }

  function handleStatusChange(e) {
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category,
        status: e.target.value,
        page: 1,
      }),
    );
  }

  function handlePageChange(nextPage) {
    setSearchParams(
      buildSearchParams({
        q: qUrl,
        category,
        status,
        page: nextPage,
      }),
    );
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      const isLastItemOnPage = data.length === 1 && page > 1;
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      if (isLastItemOnPage) {
        setSearchParams(
          buildSearchParams({
            q: qUrl,
            category,
            status,
            page: page - 1,
          }),
          { replace: true },
        );
      } else {
        setReloadKey((prev) => prev + 1);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Không thể xoá sản phẩm';
      showToast(message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="top">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" data-testid="add-button" className="btn-red">
          Thêm sản phẩm
        </Link>
      </div>

      <div className="bar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          data-testid="category-filter"
          value={category}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang kinh doanh</option>
          <option value="inactive">Ngừng kinh doanh</option>
        </select>
      </div>

      {loading && (
        <div data-testid="loading" className="box">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="box">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-red"
            onClick={() => setReloadKey((prev) => prev + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div data-testid="empty-state" className="box">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <>
          <ProductTable
            products={data}
            categoryMap={categoryMap}
            onDelete={(product) => setDeleteTarget(product)}
          />
          <div data-testid="pagination" className="pag">
            <button
              type="button"
              data-testid="page-prev"
              className="btn"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="btn"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {deleteTarget && (
        <div className="bg" role="dialog" aria-modal="true">
          <div data-testid="confirm-dialog" className="modal">
            <h3>Xác nhận xoá</h3>
            <p>
              Bạn có chắc muốn xoá sản phẩm <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                data-testid="confirm-no"
                className="btn"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                data-testid="confirm-yes"
                className="btn-red"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? 'Đang xoá...' : 'Xoá'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
