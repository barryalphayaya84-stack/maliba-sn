CREATE OR REPLACE FUNCTION get_vendor_analytics(
  p_shop_id UUID,
  p_days INTEGER DEFAULT 30
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result JSONB;
  v_shop shops%ROWTYPE;
  v_period_start TIMESTAMPTZ := NOW() - (p_days || ' days')::INTERVAL;
BEGIN
  -- Vérifier que l'appelant est bien le propriétaire de la boutique
  SELECT * INTO v_shop FROM shops WHERE id = p_shop_id;
  IF NOT FOUND OR v_shop.vendor_id != auth.uid() THEN
    RETURN jsonb_build_object('error', 'Non autorisé');
  END IF;

  SELECT jsonb_build_object(
    'total_revenue', COALESCE(SUM(o.total_amount * 0.88), 0), -- 12% commission déduite
    'total_orders', COUNT(DISTINCT o.id),
    'total_products', (SELECT COUNT(*) FROM products WHERE shop_id = p_shop_id AND status = 'active'),
    'total_views', COALESCE(SUM(p.view_count), 0),
    'conversion_rate', ROUND(
      (COUNT(DISTINCT o.id)::numeric / NULLIF(SUM(p.view_count), 0) * 100), 2
    ),
    'avg_order_value', COALESCE(AVG(o.total_amount), 0),
    'period_days', p_days,
    'period_start', v_period_start
  ) INTO v_result
  FROM products p
  LEFT JOIN orders o ON o.shop_id = p_shop_id
    AND o.status NOT IN ('cancelled', 'refunded')
    AND o.created_at >= v_period_start
  WHERE p.shop_id = p_shop_id;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION get_vendor_analytics(UUID, INTEGER) TO authenticated;
