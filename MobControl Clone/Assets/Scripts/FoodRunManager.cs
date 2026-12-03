using System;
using TMPro;
using UnityEngine;

/// <summary>Runtime state for the ASMR FOOD RUN prototype.</summary>
public class FoodRunManager : MonoBehaviour
{
    public static FoodRunManager Instance { get; private set; }

    [Header("Run state")]
    [SerializeField, Min(1)] private int startingCrowd = 1;
    [SerializeField, Min(1)] private int maxCrowd = 500;
    [SerializeField] private int startingFoodScore;

    [Header("Optional UI")]
    [SerializeField] private TMP_Text crowdLabel;
    [SerializeField] private TMP_Text foodScoreLabel;

    public int CrowdCount { get; private set; }
    public int FoodScore { get; private set; }

    public event Action<int> CrowdChanged;
    public event Action<int> FoodScoreChanged;

    private void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Debug.LogWarning("Duplicate FoodRunManager removed.", this);
            Destroy(gameObject);
            return;
        }

        Instance = this;
        CrowdCount = Mathf.Clamp(startingCrowd, 1, maxCrowd);
        FoodScore = Mathf.Max(0, startingFoodScore);
        RefreshUI();
    }

    private void OnDestroy()
    {
        if (Instance == this) Instance = null;
    }

    public void AddFood(int points)
    {
        if (points <= 0) return;
        FoodScore += points;
        if (foodScoreLabel != null) foodScoreLabel.text = FoodScore.ToString();
        FoodScoreChanged?.Invoke(FoodScore);
    }

    public void ApplyCrowdGate(FoodGate.GateOperation operation, int amount)
    {
        amount = Mathf.Max(0, amount);
        switch (operation)
        {
            case FoodGate.GateOperation.Add: CrowdCount += amount; break;
            case FoodGate.GateOperation.Multiply: CrowdCount *= Mathf.Max(1, amount); break;
            case FoodGate.GateOperation.Subtract: CrowdCount -= amount; break;
        }

        CrowdCount = Mathf.Clamp(CrowdCount, 1, maxCrowd);
        if (crowdLabel != null) crowdLabel.text = CrowdCount.ToString();
        CrowdChanged?.Invoke(CrowdCount);
    }

    private void RefreshUI()
    {
        if (crowdLabel != null) crowdLabel.text = CrowdCount.ToString();
        if (foodScoreLabel != null) foodScoreLabel.text = FoodScore.ToString();
    }

    public void ResetRun()
    {
        CrowdCount = Mathf.Clamp(startingCrowd, 1, maxCrowd);
        FoodScore = Mathf.Max(0, startingFoodScore);
        RefreshUI();
        CrowdChanged?.Invoke(CrowdCount);
        FoodScoreChanged?.Invoke(FoodScore);
    }
}
