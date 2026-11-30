import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';

const SKU_REGEX = /^[A-Z]{4}-\d{3}$/;

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validateForm(form) {
  const nextErrors = {};
  const trimmedName = form.name.trim();
  if (trimmedName.length < 3 || trimmedName.length > 100) {
    nextErrors.name = 'Tên sản phẩm từ 3 đến 100 ký tự';
  }
  if (!SKU_REGEX.test(form.sku)) {
    nextErrors.sku = 'SKU có dạng ABCD-123';
  }
  if (!form.category) {
    nextErrors.category = 'Vui lòng chọn danh mục';
  }
  const priceNum = Number(form.price);
  if (String(form.price).trim() === '' || Number.isNaN(priceNum) || !(priceNum > 0)) {
    nextErrors.price = 'Giá phải lớn hơn 0';
  }
  const stockNum = Number(form.stock);
  if (
    String(form.stock).trim() === '' ||
    !Number.isInteger(stockNum) ||
    stockNum < 0
  ) {
    nextErrors.stock = 'Tồn kho là số nguyên không âm';
  }
  if (!['active', 'inactive'].includes(form.status)) {
    nextErrors.status = 'Trạng thái không hợp lệ';
  }
  return nextErrors;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/categories')
      .then((res) => {
        if (!cancelled) {
          setCategories(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) {
      setForm(INITIAL_FORM);
      setErrors({});
      setLoadError('');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError('');

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (cancelled) return;
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: String(p.price ?? ''),
          stock: String(p.stock ?? ''),
          status: p.status ?? 'active',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(err.response?.data?.message || 'Không thể tải sản phẩm');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const statusCode = err.response?.status;
      const data = err.response?.data;
      if (statusCode === 409) {
        setErrors((prev) => ({
          ...prev,
          sku: data?.message || 'SKU đã tồn tại',
        }));
      } else if (statusCode === 400 && data?.field) {
        setErrors((prev) => ({
          ...prev,
          [data.field]: data.message || 'Dữ liệu không hợp lệ',
        }));
      } else {
        setSubmitError(data?.message || err.message || 'Lưu sản phẩm thất bại');
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div data-testid="loading" className="box">
        Đang tải dữ liệu...
      </div>
    );
  }

  if (loadError) {
    return (
      <div data-testid="error-message" className="box">
        <p>{loadError}</p>
        <Link to="/products" className="btn">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      {submitError && (
        <div data-testid="error-message" className="err-box">
          {submitError}
        </div>
      )}

      <form data-testid="product-form" onSubmit={handleSubmit} noValidate>
        <div className="f">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p data-testid="field-error-name" className="err">
              {errors.name}
            </p>
          )}
        </div>

        <div className="f">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            placeholder="VD: PHON-001"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p data-testid="field-error-sku" className="err">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="f">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p data-testid="field-error-category" className="err">
              {errors.category}
            </p>
          )}
        </div>

        <div className="f">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && (
            <p data-testid="field-error-price" className="err">
              {errors.price}
            </p>
          )}
        </div>

        <div className="f">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p data-testid="field-error-stock" className="err">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="f">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang kinh doanh</option>
            <option value="inactive">Ngừng kinh doanh</option>
          </select>
          {errors.status && (
            <p data-testid="field-error-status" className="err">
              {errors.status}
            </p>
          )}
        </div>

        <div className="form-actions">
          <Link to="/products" className="btn">
            Huỷ
          </Link>
          <button
            type="submit"
            data-testid="submit-button"
            className="btn-red"
            disabled={saving}
          >
            {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
          </button>
        </div>
      </form>
    </div>
  );
}
