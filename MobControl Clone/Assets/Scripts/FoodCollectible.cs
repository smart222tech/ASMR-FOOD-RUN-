using UnityEngine;

/// <summary>Trigger-based food pickup. The runner must have the Player tag.</summary>
[RequireComponent(typeof(Collider))]
public class FoodCollectible : MonoBehaviour
{
    [SerializeField, Min(1)] private int scoreValue = 1;
    [SerializeField] private AudioClip pickupSound;
    [SerializeField, Range(0f, 1f)] private float soundVolume = 0.8f;
    [SerializeField] private GameObject pickupEffect;

    private bool collected;

    private void Reset()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (collected || !other.CompareTag("Player")) return;

        FoodRunManager manager = FoodRunManager.Instance;
        if (manager == null)
        {
            Debug.LogWarning("FoodCollectible needs a FoodRunManager in the active scene.", this);
            return;
        }

        collected = true;
        manager.AddFood(scoreValue);

        if (pickupSound != null)
            AudioSource.PlayClipAtPoint(pickupSound, transform.position, soundVolume);

        if (pickupEffect != null)
            Instantiate(pickupEffect, transform.position, Quaternion.identity);

        Destroy(gameObject);
    }
}
