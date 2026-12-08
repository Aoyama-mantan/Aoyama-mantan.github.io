---
title: 生成式检索与推荐系统中的 Semantic ID 构建笔记
type: RECSYS
date: 2026-11-24
summary: 探讨从双塔向量近邻检索（ANN）向基于 RQ-VAE 离散语义编码的生成式推荐范式演进。
---

近年来推荐系统召回与排序链路正在经历从 **判别式打分（Retrieve-then-Rank）** 到 **生成式序列建模（Generative Retrieval）** 的结构性演进。其关键桥梁在于如何将海量候选物品映射为紧凑且具备层次语义的离散 Token 序列（即 Semantic ID）。

## 为什么随机哈希 ID 难以泛化？

在传统协同过滤或精排模型中，每个物品通常分配一个独立的随机原子 ID（Atomic ID）：

1. **词表膨胀与冷启动脆弱**：百万级物料会导致 Embedding 表占据绝大部分显存，且新上架物品缺乏交互历史时几乎无法获得有效表征。
2. **缺乏语义共享结构**：两篇主题高度相近的技术文章在 ID 空间中毫无关联，模型难以通过前缀共享知识。
3. **检索与生成割裂**：内积最大搜索（MIPS）难以直接享受自回归 Transformer 解码时的交叉注意力交互能力。

## RQ-VAE 残差量化核心流程

残差向量量化（Residual Quantization VAE）通过对多模态内容表征逐层聚类，生成从粗粒度类目到细粒度特征的离散码本元组 `(c₁, c₂, …, c_L)`：

```python
import torch
import torch.nn.functional as F

def residual_quantize(x: torch.Tensor, codebooks: list[torch.Tensor]) -> list[torch.Tensor]:
    """将连续语义向量 x 逐层量化为离散 Semantic ID 序列。"""
    residual = x
    semantic_ids = []
    for book in codebooks:
        # 计算残差向量与当前层码本的欧氏距离
        dists = torch.cdist(residual, book, p=2)
        indices = torch.argmin(dists, dim=-1)
        quantized = F.embedding(indices, book)
        # Straight-Through Estimator 保持梯度回传
        quantized_st = residual + (quantized - residual).detach()
        residual = residual - quantized_st
        semantic_ids.append(indices)
    return semantic_ids
```

### 码本坍缩（Codebook Collapse）常见对策

- 使用 **K-Means 初始化** 第一批训练样本的聚类中心，避免初始死码（Dead Codes）。
- 在最后一层附加唯一冲突消解位，确保相同前缀下的不同单品仍可被精确区分。
- 在自回归解码阶段结合前缀树（Trie）约束 Beam Search，保证生成的每一个 Token 序列都对应合法的在线物料（关于推理侧缓存优化，可参考 [高效注意力与 KV-Cache 压缩精读](./attention-scaling-notes.md)）。
