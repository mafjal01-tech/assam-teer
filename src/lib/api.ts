import { Result, CommonNumber, Post, Settings } from '../types';

const API_URL = '/api';

function getHeaders() {
  const token = localStorage.getItem('adminToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchResults(): Promise<Result[]> {
  const res = await fetch(`${API_URL}/results`);
  return res.json();
}

export async function fetchTodayResult(): Promise<Result> {
  const res = await fetch(`${API_URL}/results/today`);
  return res.json();
}

export async function saveResult(data: Partial<Result>) {
  const res = await fetch(`${API_URL}/results`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteResult(id: number) {
  const res = await fetch(`${API_URL}/results/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return res.json();
}

export async function fetchCommonNumbers(): Promise<CommonNumber[]> {
  const res = await fetch(`${API_URL}/common-numbers`);
  return res.json();
}

export async function fetchTodayCommonNumbers(): Promise<CommonNumber> {
  const res = await fetch(`${API_URL}/common-numbers/today`);
  return res.json();
}

export async function saveCommonNumbers(data: Partial<CommonNumber>) {
  const res = await fetch(`${API_URL}/common-numbers`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchPosts(): Promise<Post[]> {
  const res = await fetch(`${API_URL}/posts`);
  return res.json();
}

export async function fetchPost(slug: string): Promise<Post> {
  const res = await fetch(`${API_URL}/posts/${slug}`);
  if (!res.ok) throw new Error('Post not found');
  return res.json();
}

export async function savePost(data: Partial<Post>) {
  const method = data.id ? 'PUT' : 'POST';
  const url = data.id ? `${API_URL}/posts/${data.id}` : `${API_URL}/posts`;
  const res = await fetch(url, {
    method,
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deletePost(id: number) {
  const res = await fetch(`${API_URL}/posts/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return res.json();
}

export async function fetchSettings(): Promise<Settings> {
  const res = await fetch(`${API_URL}/settings`);
  return res.json();
}

export async function saveSettings(data: Partial<Settings>) {
  const res = await fetch(`${API_URL}/settings`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchStats() {
  const res = await fetch(`${API_URL}/stats`, { headers: getHeaders() });
  return res.json();
}

export async function uploadFile(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const token = localStorage.getItem('adminToken');
  const res = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Upload failed');
  }

  return res.json();
}
