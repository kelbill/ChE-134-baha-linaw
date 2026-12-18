# Exports stills + animation frames from Baha_Linaw_Station.skp
# Launched with: SketchUp.exe <model.skp> -RubyStartup <this file>
OUT = "C:/Users/user/Downloads/che 134 final project/visuals/cad"

def bl_write(view, name)
  view.refresh
  view.write_image(filename: File.join(OUT, name), width: 1920, height: 1080,
                   antialias: true, transparent: false)
end

def bl_export
  require 'fileutils'
  FileUtils.mkdir_p(OUT)
  FileUtils.mkdir_p(File.join(OUT, "orbit"))
  FileUtils.mkdir_p(File.join(OUT, "flood"))
  m = Sketchup.active_model
  v = m.active_view
  m.options["PageOptions"]["ShowTransition"] = false
  log = []

  # 1) one still per scene
  m.pages.each_with_index do |p, i|
    m.pages.selected_page = p
    bl_write(v, format("scene_%d_%s.png", i + 1, p.name.gsub(/[^A-Za-z0-9]+/, "_")))
    log << "scene #{p.name}"
  end

  # 2) 360-degree orbit using the clean overview layer state
  m.pages.selected_page = m.pages[1]
  tgt = Geom::Point3d.new(4.4.m, 2.6.m, 1.2.m)
  r = Math.sqrt(7.9**2 + 12.1**2).m
  h = 5.8.m
  a0 = Math.atan2(-12.1, -7.9)
  n = 300
  n.times do |k|
    a = a0 + 2 * Math::PI * k / n
    eye = Geom::Point3d.new(tgt.x + r * Math.cos(a), tgt.y + r * Math.sin(a), tgt.z + h)
    v.camera = Sketchup::Camera.new(eye, tgt, Z_AXIS, true, 35.0)
    bl_write(v, format("orbit/orbit_%04d.png", k))
  end
  log << "orbit #{n}"

  # 3) flood rising 0 -> 1.0 m (scene 3 layer state)
  m.pages.selected_page = m.pages[2]
  flood = m.entities.grep(Sketchup::Group).find { |g| g.name.start_with?("Design_Flood") }
  if flood
    orig = flood.transformation
    m.start_operation("flood anim", true)
    nf = 90
    (0..nf).each do |k|
      s = [0.01, k.to_f / nf].max
      flood.transformation = orig * Geom::Transformation.scaling(ORIGIN, 1, 1, s)
      bl_write(v, format("flood/flood_%04d.png", k))
    end
    m.abort_operation
    log << "flood #{nf + 1}"
  else
    log << "flood group not found"
  end

  File.write(File.join(OUT, "DONE.txt"), log.join("\n"))
rescue => e
  File.write(File.join(OUT, "ERROR.txt"), "#{e.class}: #{e.message}\n#{e.backtrace.first(8).join("\n")}")
end

UI.start_timer(8, false) { bl_export }
