'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Memo, MemoFormData, MemoSummary } from '@/types/memo'
import { memoRepository } from '@/utils/memoRepository'
import { migrateLocalMemos } from '@/utils/migrateLocalMemos'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // 메모 로드 (LocalStorage 메모가 있으면 먼저 Supabase로 이전)
  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      try {
        try {
          await migrateLocalMemos()
        } catch (migrationError) {
          // 이전 실패 시 LocalStorage 원본은 보존되며 다음 실행 때 재시도한다
          console.error('Failed to migrate local memos:', migrationError)
        }
        const loadedMemos = await memoRepository.getMemos()
        if (!cancelled) {
          setMemos(loadedMemos)
          setError(null)
        }
      } catch (loadError) {
        console.error('Failed to load memos:', loadError)
        if (!cancelled) setError('메모를 불러오지 못했습니다.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  // 메모 생성
  const createMemo = useCallback(
    async (formData: MemoFormData): Promise<Memo | null> => {
      const now = new Date().toISOString()
      const newMemo: Memo = {
        id: uuidv4(),
        ...formData,
        createdAt: now,
        updatedAt: now,
      }

      try {
        await memoRepository.addMemo(newMemo)
        setMemos(prev => [newMemo, ...prev])
        setError(null)
        return newMemo
      } catch (e) {
        console.error('Failed to create memo:', e)
        setError('메모를 저장하지 못했습니다.')
        return null
      }
    },
    []
  )

  // 메모 업데이트
  const updateMemo = useCallback(
    async (id: string, formData: MemoFormData): Promise<void> => {
      const existingMemo = memos.find(memo => memo.id === id)
      if (!existingMemo) return

      const updatedMemo: Memo = {
        ...existingMemo,
        ...formData,
        updatedAt: new Date().toISOString(),
      }

      try {
        await memoRepository.updateMemo(updatedMemo)
        setMemos(prev =>
          prev.map(memo => (memo.id === id ? updatedMemo : memo))
        )
        setError(null)
      } catch (e) {
        console.error('Failed to update memo:', e)
        setError('메모를 수정하지 못했습니다.')
      }
    },
    [memos]
  )

  // AI 요약 저장 (메모 내용 수정이 아니므로 updatedAt은 유지)
  const saveSummary = useCallback(
    async (id: string, summary: MemoSummary): Promise<void> => {
      try {
        await memoRepository.saveSummary(id, summary)
        setMemos(prev =>
          prev.map(memo => (memo.id === id ? { ...memo, summary } : memo))
        )
        setError(null)
      } catch (e) {
        console.error('Failed to save summary:', e)
        setError('요약을 저장하지 못했습니다.')
      }
    },
    []
  )

  // 메모 삭제
  const deleteMemo = useCallback(async (id: string): Promise<void> => {
    try {
      await memoRepository.deleteMemo(id)
      setMemos(prev => prev.filter(memo => memo.id !== id))
      setError(null)
    } catch (e) {
      console.error('Failed to delete memo:', e)
      setError('메모를 삭제하지 못했습니다.')
    }
  }, [])

  // 메모 검색
  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  // 카테고리 필터링
  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  // 필터링된 메모 목록
  const filteredMemos = useMemo(() => {
    let filtered = memos

    // 카테고리 필터링
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    // 검색 필터링
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  // 통계 정보
  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    // 상태
    memos: filteredMemos,
    loading,
    error,
    searchQuery,
    selectedCategory,
    stats,

    // 메모 CRUD
    createMemo,
    updateMemo,
    deleteMemo,
    saveSummary,

    // 필터링 & 검색
    searchMemos,
    filterByCategory,
  }
}
