---
title: 高效注意力与长序列 KV-Cache 压缩精读
type: ARCHITECTURE
date: 2026-11-15
summary: 梳理 MQA、GQA 与跨层低秩潜在注意力（MLA）在长上下文推理中的显存与带宽权衡。
---

当序列长度扩展至数万乃至数十万 Token 时，自回归解码阶段的性能瓶颈迅速从 **算力受限（Compute-bound）** 转向 **显存带宽受限（Memory-bandwidth-bound）**。每一轮生成新 Token 都需要反复从 HBM 读取历史全量 Key-Value 缓存。

## 主流注意力缓存结构对比

假设隐藏层维度为 `d`，注意力头数为 `n_h`，单头维度为 `d_h`，键值组数为 `n_g`：

| 架构变体 | 单 Token 缓存开销 | 核心权衡点 |
| :--- | :--- | :--- |
| **MHA**（标准多头注意力） | `2 × n_h × d_h` | 表达能力最完整，但长序列 KV 显存占用最高 |
| **MQA**（多查询注意力） | `2 × d_h` | 所有 Query 头共享单组 KV，吞吐极高但存在轻微质量折损 |
| **GQA**（分组查询注意力） | `2 × n_g × d_h` | 在 MHA 精度与 MQA 推理速度之间取得工程平衡 |
| **MLA**（多头潜在注意力） | `d_c + d_r` | 将 KV 联合投影至低维潜在向量并在计算时矩阵吸收 |

---

## 矩阵吸收（Matrix Absorption）直觉

低秩联合压缩之所以能在推理时不重新展开完整键值张量，关键在于线性投影可被吸收进 Query 侧与输出侧权重中：

```python
# 设 c_kv 为缓存的低维潜在向量: [batch, seq_len, d_latent]
# W_uk 为上投影 Key 矩阵: [n_heads, d_head, d_latent]
# 将 W_uk 提前合入 Query 投影: q_absorbed = einsum("bhd,hdk->bhk", q_nope, W_uk)
attn_logits = torch.einsum("bhk,bsk->bhs", q_absorbed, c_kv) * scale
```

> 在实际系统部署中，除了压缩单步缓存体积，配合 PagedAttention 消除显存碎片往往能带来更直接的并发吞吐提升。

在长用户行为序列建模场景下，这类稀疏与低秩注意力机制同样正在被引入在线推荐打分器中，与 [生成式检索与 Semantic ID](./generative-retrieval-recsys.md) 共同构成新一代序列建模底座。
