const examples = [
  {
    title: '缺少对照数据',
    source: '有项目参与名单，只有一句「好像快了四分之一」。缺少时间范围、统计口径和原始报表。',
    verdict: '去掉数字 · 保留已确认的职责',
    line: '参与工单分流流程调整。',
    reason: '先补前后两期同口径记录。目前无法核实变化幅度。',
  },
  {
    title: '团队月报，未标明分工',
    source:
      '报表可核对团队变化，暂时找不到个人操作记录。可作为面试背景，不把团队结果记成个人业绩。',
    verdict: '团队数据可查 · 个人成稿暂缓引用数字',
    line: '参与工单分流流程调整。',
    reason: '下一步查找本人负责的规则、变更记录和负责人确认，避免把团队平均值写成个人成绩。',
  },
  {
    title: '团队报表与个人变更单',
    source: '同一项目、同一统计口径。已核验本人负责分类规则配置，团队还有其他成员参与。',
    verdict: '保留数字 · 标明团队口径',
    line: '负责工单分类规则配置。调整后，团队平均处理时长从 40 分钟降至 30 分钟，缩短 25%。',
    reason: '个人工作和团队结果分别陈述。前后对比仍无法证明单一改动造成全部变化。',
  },
]
const buttons = [...document.querySelectorAll('#levels button')]
function review(index) {
  const sample = examples[index]
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
  document.querySelector('#docName').textContent = sample.title
  document.querySelector('#documentNote').textContent = sample.source
  document.querySelector('#compare').hidden = index === 0
  document.querySelector('#verdict').textContent = sample.verdict
  document.querySelector('#finalLine').textContent = sample.line
  document.querySelector('#reason').textContent = sample.reason
  document.querySelector('#download').onclick = () => {
    const data = [
      '知友 · 合成练习，不能作为真实履历',
      sample.title,
      sample.source,
      sample.verdict,
      '示例成稿',
      sample.line,
      '复核提示',
      sample.reason,
    ].join('\\n')
    const url = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = '示例核对单-' + (index + 1) + '.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
buttons.forEach((b, i) => b.addEventListener('click', () => review(i)))
review(0)
