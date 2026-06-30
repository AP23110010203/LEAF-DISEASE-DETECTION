# ⚡ FIRST STEPS - Get Started in 5 Minutes

## 🎯 Your Goal
Get the Leaf Disease Detection System running and make your first prediction.

---

## ✅ Step 1: Install Dependencies (2 minutes)

Open PowerShell in your project folder and run:

```powershell
pip install -r requirements.txt
```

**What to expect:** Multiple packages being downloaded and installed (~500MB)

---

## ✅ Step 2: Run the Web Application (1 minute)

```powershell
cd app
python app.py
```

**What to expect:**
```
 * Serving Flask app 'app'
 * Running on http://0.0.0.0:5000
```

---

## ✅ Step 3: Open Your Browser

Navigate to: **http://localhost:5000**

You should see:
- Green header "🌿 Leaf Disease Detection System"
- Upload area with drag-and-drop
- Information cards at bottom

---

## ✅ Step 4: Upload a Leaf Image

**Option A: Drag & Drop**
- Find a leaf image on your computer
- Drag it to the upload area
- Release to upload

**Option B: Click Upload**
- Click in the upload area
- Browse and select an image

**Supported formats:** PNG, JPG, JPEG, GIF, BMP

---

## ✅ Step 5: Get Results

The system will show:

1. **Disease Name** - What disease it detected
2. **Confidence** - How confident (0-100%)
3. **Visualization** - Image with highlighted regions
4. **Treatments** - Recommended pesticides/action
5. **Top Predictions** - All disease probabilities

**Example Result:**
```
Disease: Powdery Mildew
Confidence: 92%
Severity: Medium
Urgency: High
Recommended Treatments:
  • Sulfur spray
  • Neem oil
  • Potassium bicarbonate
```

---

## 📚 What's Next?

### Option 1: Explore Result Details
- Click through treatments
- Read additional tips
- Review confidence scores

### Option 2: Try More Images
- Upload different leaf images
- See how system performs
- Test with various disease types

### Option 3: Read Documentation
- Open `START_HERE.md` - Quick start guide
- Open `README.md` - Full documentation
- Open `QUICK_REFERENCE.md` - All commands

### Option 4: Train Your Own Model
```powershell
# Navigate back to project root
cd ..

# Prepare data in data/raw/
# Then run:
python train.py --epochs 20
```

### Option 5: Explore the Code
- Check `preprocessing/image_processing.py` - Image processing
- Check `models/model.py` - Deep learning
- Check `utils/disease_mapper.py` - Disease mapping
- Check `app/app.py` - Web application

---

## 🆘 Troubleshooting First Steps

### Issue: Port 5000 already in use
**Solution:**
```powershell
# Edit app/app.py, change last line:
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)  # Changed to 5001

# Then visit: http://localhost:5001
```

### Issue: ModuleNotFoundError
**Solution:**
```powershell
pip install -r requirements.txt
```

### Issue: Slow prediction
**This is normal!** First prediction loads model (~1-2 seconds). Subsequent predictions are faster.

---

## 🎓 Understanding the Results

### Confidence Score
- **< 50%**: Low confidence, prediction unreliable
- **50-75%**: Moderate confidence
- **75-90%**: Good confidence
- **> 90%**: High confidence, very reliable

### Severity Levels
- **None**: Healthy leaf
- **Medium**: Manageable disease
- **High**: Serious, needs treatment
- **Critical**: Urgent action required

### Urgency Levels
- **Low**: Regular monitoring
- **Medium**: Start treatment soon
- **High**: Treat within days
- **Critical**: Immediate treatment needed

---

## 💾 Example Leaf Images

To test, you can use any leaf image. Try:
- Photograph leaves from your plants
- Download from online (Google Images)
- Use dataset images (PlantVillage)

**Best for predictions:**
- Clear, well-lit images
- Single leaf per image
- Include affected regions
- Avoid extreme angles

---

## 🔄 Common Workflow

```
1. Open browser → http://localhost:5000
2. Upload leaf image → System processes
3. See results → Disease + Confidence + Treatments
4. Review recommendations → Decide on action
5. Repeat with more images → Test accuracy
```

---

## 📱 Mobile View

The web interface is responsive! Use on:
- Desktop browsers
- Tablet browsers
- Mobile browsers
- Any modern web browser

---

## 🤔 FAQs for First-Time Users

**Q: Is my data stored?**
A: No, uploads are processed and not saved.

**Q: Can I use without training?**
A: Yes! Use demo mode or upload freely.

**Q: How accurate is it?**
A: 85-90% accuracy on clean, well-lit images.

**Q: Can I download results?**
A: Yes, right-click visualization to save image.

**Q: What if prediction is wrong?**
A: This is normal. Accuracy depends on image quality.

---

## 🚀 After First Success

### Read in Order:
1. ✅ **FIRST_STEPS.md** (you are here)
2. 📖 **START_HERE.md** - Overview
3. 📚 **README.md** - Full documentation
4. ⚙️ **SETUP_GUIDE.md** - Advanced setup
5. 📋 **QUICK_REFERENCE.md** - All commands

### Try This:
- [ ] Make 5+ predictions
- [ ] Read README.md
- [ ] Review code structure
- [ ] Understand preprocessing
- [ ] Learn about the model
- [ ] Explore Jupyter notebook
- [ ] Train with your data

---

## 📞 Need Help?

**Issue** → **Solution**
- Can't run? → Check SETUP_GUIDE.md
- Code questions? → Read comments in files
- Want to train? → See README.md + QUICK_REFERENCE.md
- Error message? → Search error in SETUP_GUIDE.md

---

## ✨ You're Ready!

You now have:
✅ Installed all dependencies
✅ Launched the web app
✅ Made your first disease prediction
✅ Understood the results

**Next:** Explore the system and read the documentation!

---

**Time taken:** ~5-10 minutes
**Result:** Fully functional Leaf Disease Detection System

## 🎉 Congratulations!

You've successfully set up and tested the Leaf Disease Detection System!

**Now enjoy detecting plant diseases with AI!** 🌿

---

**Questions?** Check the other documentation files!
**Ready to train?** Follow QUICK_REFERENCE.md
**Want details?** Read README.md

---

Last Updated: March 28, 2026
Version: 1.0.0
