import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}, reloadKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const category = params.category || '';
  const status = params.status || '';
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const parsedLimit = Number(params.limit);
  const limit = Number.isInteger(parsedLimit) && parsedLimit >= 1 ? parsedLimit : 12;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        setData(res.data.data || []);
        setTotal(res.data.total ?? 0);
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        const message = err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error };
}
