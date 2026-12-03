using TMPro;
using UnityEngine;

/// <summary>One-shot Add, Multiply or Subtract gate for the whole crowd.</summary>
[RequireComponent(typeof(Collider))]
public class FoodGate : MonoBehaviour
{
    public enum GateOperation { Add, Multiply, Subtract }

    [SerializeField] private GateOperation operation = GateOperation.Add;
    [SerializeField, Min(0)] private int amount = 10;
    [SerializeField] private TMP_Text gateLabel;
    [SerializeField] private bool hideAfterUse;

    private bool used;

    private void Reset()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void Start()
    {
        if (gateLabel == null) return;
        string symbol = operation == GateOperation.Add ? "+" :
                        operation == GateOperation.Multiply ? "×" : "−";
        gateLabel.text = symbol + amount;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (used || !other.CompareTag("Player")) return;

        FoodRunManager manager = FoodRunManager.Instance;
        if (manager == null)
        {
            Debug.LogWarning("FoodGate needs a FoodRunManager in the active scene.", this);
            return;
        }

        used = true;
        manager.ApplyCrowdGate(operation, amount);
        if (hideAfterUse) gameObject.SetActive(false);
    }
}
