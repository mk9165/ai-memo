// ISO 8601 문자열을 한국어 날짜/시간 표기로 변환
export const formatDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
