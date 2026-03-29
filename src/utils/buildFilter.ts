/**
 * @param payload Dữ liệu query từ request
 * @param regexFields Mảng các trường cần tìm kiếm theo Regex (chứa từ khóa)
 * @param ignoreFields Mảng các trường cần loại bỏ khỏi filter (vd: page, limit)
 */
export const buildFilter = (payload: any, regexFields: string[] = [], ignoreFields: string[] = []) => {
  const filter: any = {}
  Object.entries(payload).forEach(([key, value]) => {
    if (value == undefined || value === '' || ignoreFields.includes(key)) {
      return
    }

    if (regexFields.includes(key)) {
      // Tìm kiếm không phân biệt hoa thường
      filter[key] = { $regex: value, $options: 'i' }
    } else {
      // Tìm kiếm chính xác
      filter[key] = value
    }
  })

  return filter
}
