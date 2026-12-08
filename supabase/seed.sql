-- Seed SPBU Pertamina Kota Samarinda untuk lingkungan lokal/pengembangan.
-- Jangan dijalankan di produksi.
-- PIN demo untuk semua SPBU contoh: 1111
do $$
declare
  v_1 uuid; v_2 uuid; v_3 uuid; v_3 uuid; v_3 uuid; v_3 uuid;
  v_3 uuid; v_3 uuid; v_3 uuid; v_3 uuid; v_3 uuid; v_3 uuid;
begin
  v_1 := public.register_station(
    'SPBU COCO Pertamina 61.751.01',
    'Jl. Kesuma Bangsa, Kel. Bugis, Kec. Samarinda Kota',
    '61.751.01', '1111', 'Samarinda Kota', '24 Jam', -0.5020, 117.1510
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'lancar',
        note_text = 'Stok lengkap 24 jam, antrean roda 2 & 4 lancar.',
        note_at = now() - interval '15 minutes'
    where id = v_1;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '15 minutes'
    where station_id = v_1 and fuel_type in ('pertalite', 'pertamax', 'pertamax_turbo', 'dexlite');
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '15 minutes'
    where station_id = v_1 and fuel_type = 'solar';

  v_2 := public.register_station(
    'SPBU COCO Pertamina 61.751.02',
    'Jl. Slamet Riyadi, Kel. Karang Asam Ulu, Kec. Sungai Kunjang',
    '61.751.02', '1111', 'Sungai Kunjang', '24 Jam', -0.5280, 117.1350
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'sedang',
        note_text = 'Jalur Pertalite agak ramai arah Jembatan Mahakam.',
        note_at = now() - interval '12 minutes'
    where id = v_2;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '12 minutes'
    where station_id = v_2;

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.03',
    'Jl. Ir. H. Juanda, Kel. Air Putih, Kec. Samarinda Ulu',
    '64.751.03', '1111', 'Samarinda Ulu', '06.00 – 22.00 WITA', -0.4875, 117.1290
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'padat',
        note_text = 'Antrean padat ±15 menit, jalur roda 4 diatur petugas.',
        note_at = now() - interval '25 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '25 minutes'
    where station_id = v_3 and fuel_type in ('pertalite', 'pertamax');
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '25 minutes'
    where station_id = v_3 and fuel_type in ('pertamax_turbo', 'dexlite');
  update public.fuel_stocks set status = 'kosong', updated_at = now() - interval '25 minutes'
    where station_id = v_3 and fuel_type = 'solar';

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.09',
    'Jl. Panglima M. Noor No. 50, Kel. Sempaja Selatan, Kec. Samarinda Utara',
    '64.751.09', '1111', 'Samarinda Utara', '24 Jam', -0.4530, 117.1610
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'sedang',
        note_text = 'Solar & Dexlite tersedia untuk kendaraan niaga.',
        note_at = now() - interval '50 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '50 minutes'
    where station_id = v_3 and fuel_type in ('pertalite', 'pertamax', 'solar', 'dexlite');
  update public.fuel_stocks set status = 'kosong', updated_at = now() - interval '50 minutes'
    where station_id = v_3 and fuel_type = 'pertamax_turbo';

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.11',
    'Jl. Sultan Sulaiman No. 8, Kel. Sambutan, Kec. Sambutan',
    '64.751.11', '1111', 'Sambutan', '06.00 – 22.00 WITA', -0.5175, 117.1770
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'lancar',
        note_text = 'Pengisian pagi lancar, mohon konfirmasi kondisi siang.',
        note_at = now() - interval '4 hours 20 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '4 hours 20 minutes'
    where station_id = v_3 and fuel_type in ('pertalite', 'dexlite');
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '4 hours 10 minutes'
    where station_id = v_3 and fuel_type in ('pertamax', 'solar');
  update public.fuel_stocks set status = 'kosong', updated_at = now() - interval '4 hours 10 minutes'
    where station_id = v_3 and fuel_type = 'pertamax_turbo';

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.14',
    'Jl. Urip Sumoharjo No. 111, Kel. Sidomulyo, Kec. Samarinda Ilir',
    '64.751.14', '1111', 'Samarinda Ilir', '06.00 – 22.00 WITA', -0.4955, 117.1635
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'lancar',
        note_text = 'Pertalite baru isi tangki, langsung merapat.',
        note_at = now() - interval '70 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '70 minutes'
    where station_id = v_3 and fuel_type in ('pertalite', 'pertamax', 'dexlite');
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '70 minutes'
    where station_id = v_3 and fuel_type = 'pertamax_turbo';
  update public.fuel_stocks set status = 'kosong', updated_at = now() - interval '70 minutes'
    where station_id = v_3 and fuel_type = 'solar';

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.16',
    'Jl. Teuku Umar No. 43, Kel. Karang Asam Ilir, Kec. Sungai Kunjang',
    '64.751.16', '1111', 'Sungai Kunjang', '06.00 – 22.00 WITA', -0.5125, 117.1165
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'sedang',
        note_text = 'Pertalite habis sementara, Pertamax masih tersedia.',
        note_at = now() - interval '3 hours 40 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'kosong', updated_at = now() - interval '3 hours 40 minutes'
    where station_id = v_3 and fuel_type = 'pertalite';
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '3 hours 40 minutes'
    where station_id = v_3 and fuel_type in ('pertamax', 'pertamax_turbo', 'dexlite');
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '3 hours 40 minutes'
    where station_id = v_3 and fuel_type = 'solar';

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.18',
    'Jl. H.M. Rifaddin, Kel. Tani Aman, Kec. Loa Janan Ilir',
    '64.751.18', '1111', 'Loa Janan Ilir', '06.00 – 22.00 WITA', -0.5565, 117.1160
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'lancar',
        note_text = 'Jalur lintas Balikpapan–Samarinda ramai lancar.',
        note_at = now() - interval '45 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '45 minutes'
    where station_id = v_3 and fuel_type in ('pertalite', 'pertamax', 'solar', 'dexlite');

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.19',
    'Jl. KH. Mas Mansyur No. 50, Kel. Loa Bakung, Kec. Sungai Kunjang',
    '64.751.19', '1111', 'Sungai Kunjang', '06.00 – 22.00 WITA', -0.5315, 117.1085
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'lancar',
        note_text = 'Semua nozzle aktif, pembayaran QRIS lancar.',
        note_at = now() - interval '115 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '115 minutes'
    where station_id = v_3 and fuel_type in ('pertalite', 'pertamax', 'dexlite');
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '115 minutes'
    where station_id = v_3 and fuel_type in ('pertamax_turbo', 'solar');

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.22',
    'Jl. A. Wahab Syahranie No. 199, Kel. Sempaja Selatan, Kec. Samarinda Utara',
    '64.751.22', '1111', 'Samarinda Utara', '24 Jam', -0.4585, 117.1450
  );
  update public.stations
    set verification_status = 'verified',
        queue_level = 'padat',
        note_text = 'Pertalite menipis, antrean roda 2 hingga pintu masuk.',
        note_at = now() - interval '18 minutes'
    where id = v_3;
  update public.fuel_stocks set status = 'terbatas', updated_at = now() - interval '18 minutes'
    where station_id = v_3 and fuel_type = 'pertalite';
  update public.fuel_stocks set status = 'tersedia', updated_at = now() - interval '18 minutes'
    where station_id = v_3 and fuel_type in ('pertamax', 'pertamax_turbo', 'dexlite');
  update public.fuel_stocks set status = 'kosong', updated_at = now() - interval '18 minutes'
    where station_id = v_3 and fuel_type = 'solar';

  v_3 := public.register_station(
    'SPBU Pertamina 64.751.23',
    'Jl. APT Pranoto, Kel. Sungai Keledang, Kec. Samarinda Seberang',
    '64.751.23', '1111', 'Samarinda Seberang', '06.00 – 22.00 WITA', -0.5165, 117.1365
  );
  -- Biarkan v_3 berstatus pending agar lencana verifikasi admin terlihat.
end $$;
