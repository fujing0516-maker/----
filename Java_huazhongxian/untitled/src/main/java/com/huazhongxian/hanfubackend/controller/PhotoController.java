package com.huazhongxian.hanfubackend.controller;

import com.huazhongxian.hanfubackend.entity.Photo;
import com.huazhongxian.hanfubackend.repository.PhotoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public/photos")
@CrossOrigin(origins = "*")
public class PhotoController {

	@Autowired
	private PhotoRepository photoRepository;

	@PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
	                               @RequestParam(value = "title", required = false) String title) {
		if (file.isEmpty()) {
			return ResponseEntity.badRequest().body(error("文件不能为空"));
		}
		try {
			Photo photo = new Photo();
			photo.setTitle(title != null && !title.isEmpty() ? title : file.getOriginalFilename());
			photo.setContentType(file.getContentType() != null ? file.getContentType() : MediaType.IMAGE_JPEG_VALUE);
			photo.setData(file.getBytes());
			Photo saved = photoRepository.save(photo);
			Map<String, Object> resp = new HashMap<>();
			resp.put("success", true);
			resp.put("id", saved.getId());
			resp.put("message", "上传成功");
			return ResponseEntity.ok(resp);
		} catch (IOException e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error("文件处理失败"));
		}
	}

	@GetMapping
	public ResponseEntity<?> list() {
		List<Map<String, Object>> items = photoRepository.findAll().stream().map(p -> {
			Map<String, Object> m = new HashMap<>();
			m.put("id", p.getId());
			m.put("title", p.getTitle());
			m.put("contentType", p.getContentType());
			m.put("url", "/api/public/photos/" + p.getId());
			return m;
		}).collect(Collectors.toList());
		Map<String, Object> resp = new HashMap<>();
		resp.put("success", true);
		resp.put("data", items);
		return ResponseEntity.ok(resp);
	}

	@GetMapping("/{id}")
	public ResponseEntity<byte[]> getById(@PathVariable("id") Long id) {
		return photoRepository.findById(id)
				.map(p -> ResponseEntity.ok()
						.header(HttpHeaders.CACHE_CONTROL, "max-age=86400, public")
						.contentType(MediaType.parseMediaType(p.getContentType()))
						.body(p.getData()))
				.orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
	}

	private Map<String, Object> error(String message) {
		Map<String, Object> m = new HashMap<>();
		m.put("success", false);
		m.put("message", message);
		return m;
	}
}


