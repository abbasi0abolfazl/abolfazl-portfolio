---
title: "Building a Financial Data Lakehouse for Quantitative Research"
slug: "oil-quant-lakehouse"
date: "2026-12-12"
excerpt: "From raw market data to reproducible quantitative analytics: building Oil Quant Lakehouse with Polars, DuckDB, Floci, OpenTofu, Elasticsearch, and Metabase."
tags: ["Data Engineering", "Quantitative Finance", "DuckDB", "Polars", "Python", "OpenTofu", "Elasticsearch"]
---

# Building a Financial Data Lakehouse for Quantitative Research

*From raw market data to reproducible quantitative analytics.*

**By Abolfazl Abbasi | December 2026**

## Introduction

Reliable quantitative research starts with reliable data infrastructure.

Building a trading model or an AI-powered financial application is only one part of the challenge. Collecting historical data, maintaining consistent datasets, processing financial features, and validating analytical results are equally important.

To explore these challenges, I developed **Oil Quant Lakehouse**, an open-source, local-first data engineering and quantitative analytics platform focused on WTI and Brent crude oil futures.

The objective was not to build another trading bot. It was to establish a reproducible foundation for financial market research.

## The Engineering Challenge

Financial market data comes from different sources, formats, and time periods. Before developing quantitative models, several engineering problems need to be addressed:

- Collecting and normalizing historical market data.
- Separating raw data from processed analytical datasets.
- Coordinating data ingestion and processing.
- Computing financial features consistently.
- Combining numerical market data with unstructured financial news.
- Making analytical results accessible and verifiable.

Oil Quant Lakehouse addresses these challenges through an integrated local research workflow.

## Designing the Data Infrastructure

The platform separates data ingestion, storage, analytical processing, search, and visualization.

Historical futures prices are retrieved through Yahoo Finance, while market news is collected from RSS feeds.

Python and Polars handle data transformation and normalization. Raw datasets are stored in Parquet format using Floci, a local AWS emulator that provides S3 and SQS services.

Once price ingestion is complete, an SQS event is generated for the quantitative processing pipeline.

OpenTofu provisions the local infrastructure, while Docker manages supporting services.

This approach provides an environment that can be reproduced locally without requiring a production cloud account.

## Quantitative Analytics with DuckDB

DuckDB acts as the analytical SQL engine, working with columnar datasets and financial time series.

The quantitative processing layer implements:

- Historical price analysis.
- Daily logarithmic returns.
- Rolling annualized volatility.
- STL seasonal decomposition.
- Volatility regime classification.
- Brent-WTI spread analysis.
- Rolling mean and Z-score calculations.

The processed datasets are stored separately from raw market data, allowing analytical outputs to be inspected and reused in subsequent research.

### Understanding Volatility Regimes

Financial markets do not behave consistently over time.

The platform classifies historical volatility into three regimes:

- Low volatility
- Normal volatility
- High volatility

These classifications provide a descriptive framework for studying historical market behavior and developing future research hypotheses.

### Brent-WTI Spread Analysis

The price difference between Brent and WTI provides another perspective on the crude oil market.

The platform calculates the spread, its rolling mean, and a rolling Z-score to identify deviations from recent historical behavior.

These features can support future research into cross-market relationships and mean-reversion hypotheses.

They are analytical indicators, not validated trading signals.

## Financial News and Market Events

Numerical market data provides only part of the research context.

The platform also collects energy market news, performs lightweight lexicon-based sentiment analysis, and indexes news alongside volatility regime-change events in Elasticsearch.

This creates a searchable collection of market information that could support more advanced financial NLP and AI-powered research workflows in the future.

## Business Intelligence and Visualization

The project includes an interactive Streamlit application for exploratory analysis.

I also configured a separate PostgreSQL and Metabase environment to explore business intelligence capabilities using the existing curated datasets.

The Metabase dashboard presents:

- Latest Brent and WTI closing prices.
- Historical monthly price trends.
- Brent-WTI spread and rolling mean.
- Z-score with upper and lower reference levels.
- Current volatility regimes.

This demonstrates how quantitative data products can be consumed by different visualization and analytical tools without changing the underlying processing engine.

## Validation and Results

The complete local pipeline was deployed and validated on Debian 13.

The December 12, 2026 validation produced the following results:

| Metric | Result |
|---|---:|
| Quantitative signal records | 11,428 |
| Matched Brent-WTI spread observations | 4,822 |
| Historical data coverage | 2000–2026 |
| Indexed market events | 35 |
| Repository tests passed | 8/8 |
| Streamlit dashboard views validated | 3 |
| Browser console and uncaught page errors | 0 |

Automated Playwright validation confirmed that the historical charts contained actual data, including 4,822 spread observations and 4,821 valid Z-score points.

The separate Metabase dashboard also successfully executed all seven analytical queries against PostgreSQL.

Validation reports and screenshots are available in the GitHub repository.

## Technology Stack

Python, Polars, DuckDB, PyArrow, Parquet, Floci, OpenTofu, Docker, Elasticsearch, PostgreSQL, Streamlit, Plotly, Metabase, pytest, and Playwright.

## Current Limitations

This project represents a validated local research baseline rather than a production trading system.

Several areas remain open for further development:

- Incremental ingestion and automated scheduling.
- Stronger data-quality and infrastructure monitoring.
- Point-in-time feature engineering.
- Reproducible backtesting and risk evaluation.
- Automated synchronization of the business intelligence database.

The current validation demonstrates engineering functionality and analytical reproducibility. It does not establish predictive accuracy or trading performance.

## What's Next?

Oil Quant Lakehouse is the first step toward a broader research environment combining data engineering, quantitative finance, and artificial intelligence.

Future development will focus on building reliable financial datasets, reproducible quantitative experiments, and evidence-based AI research workflows.

My long-term objective is to develop an independent, AI-powered quantitative research environment in which financial hypotheses can be systematically investigated, evaluated, and reproduced.

## Source Code

The project is open-source and available on GitHub.

- [Oil Quant Lakehouse Repository](https://github.com/abbasi0abolfazl/oil-quant-lakehouse)
- [Validated Research Baseline — v0.1.0](https://github.com/abbasi0abolfazl/oil-quant-lakehouse/releases/tag/v0.1.0)
- [Validation Evidence](https://github.com/abbasi0abolfazl/oil-quant-lakehouse/tree/master/artifacts/dashboard-validation)
