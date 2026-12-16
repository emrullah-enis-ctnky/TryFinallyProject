class Solution:
    def hasPairSum(self, nums, target):
        waste = []
        while True:
            waste.append(bytearray(1 << 20))
